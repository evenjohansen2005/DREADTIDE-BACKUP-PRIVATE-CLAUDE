# Economy Overhaul, Phase 4: Simulator and baseline (exact tasks)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Every task's implementer and reviewer reads `docs/superpowers/agent-context.md` first.** It covers the whole game, what a rebirth keeps, resets and gives (including the full Rebirth Shop), and the cross-system checklist reviewers apply.

**Goal:** An event-driven simulator that runs today's REAL server code (ServerTick, the action handlers through `Stubs.dispatch`, MarketplaceHandler, DataService save/load) for simulated players at the live cadence, plus a stamped baseline of today's unchanged game: where players hit walls, where income comes from, and whether the known facts reproduce. That baseline is checkpoint 3, "how the old game really played".

**Architecture:**
- **One player at a time.** A Lune process hosts one simulated server. It runs its players one after another, each from a fresh save to its horizon. Players never interact, so per-player seeding gives each one its own random stream (common random numbers).
- **Per-player engine (`progression.lua`).** It keeps a sub-second virtual time, measured from T0, and a small event queue: ServerMain's Heartbeat step every second, the client's TrainingSync grid, the 300 s shop refresh, AFK rejoins and the player's actions. Every action passes ActionRouter's rate limits in virtual time.
- **Behaviour.** Decision rules (`behavior.lua`) are shared. Profiles (`players/*.lua`) are data. Session layout comes from the paper model's `Model.schedule`, and the Rebirth Shop buys with the model's `Model.shopBuy` on a ctx built like `Model.rebirthContext`, so simulator and model compare like with like.
- **Outputs.**
  - A ledger attributes every balance change to a source, fails the run on any unattributed change, and records sign and exactness violations as findings.
  - `metrics.lua` turns traces into §7 rows.
  - `baseline.lua` holds the acceptance harnesses and the model-agreement rows.
  - The runner does the IO: shards, resume, stamps, CSV/JSON.

**Tech Stack:** Luau, Lune 0.10.5, bash, git; Studio once (P4.10).

**Spec:** `docs/superpowers/specs/2026-10-25-economy-design.md` (binding; "§n" = its section n). Read §7, §8 items 7-8, §10 and §11.
- Main plan: `docs/superpowers/plans/2026-10-25-economy-overhaul.md`. This file replaces its "Phase 4" block. `tune.lua`, the knob search, the speed budget and error containment stay in phase 6.
- Format and shared conventions: `docs/superpowers/plans/2026-10-25-economy-phase2.md` (player types: `Model.schedule`, `Model.dayEvents`; `Model.shopBuy`).
- Phase 3 (current text, after 3 review rounds, on branch `economy-phase3`): `docs/superpowers/plans/2026-10-25-economy-phase3.md`. Phase 4 consumes only:
  - P3.1: the generalized `mutate.luau`, `Fight.prepare(state, g): Fighter` and `Fight.role(stageData)` (roles normal, boss, mechanic, special);
  - P3.2: `FightModel.features(fighter, stage?, opts?): Feat` (`Feat.x`);
  - P3.4: `FightModel.sourceHash(texts)`;
  - P3.7: `Stamp.make(settings)` and its runner-test convention.

  Phase 4 never calls `Fight.run`, `Fight.batch` (dither) or `FightModel.predict`, and needs nothing from P3.9.
- Phase 2: `Model.knobs`, `Model.stages` (P2.1); `Model.tierChain`, `Model.gacha` (P2.3); `Model.schedule`, `Model.offlinePay` (P2.4); `Model.shopBuy`, `Model.shopEffects`, `Model.buildLog`, `Model.gearLog` (P2.5); `Model.rebirthContext` (P2.7, read for the shop ctx, not called).
- Ledger: `.superpowers/sdd/2026-10-25-economy-overhaul/progress.md`. Every item of its "PHASE 4 ENTRY" line is a step below (map in the Self-review).
- Reviews applied: `.superpowers/sdd/2026-10-25-economy-overhaul/phase4-plan-review.md` and `phase4-plan-rereview.md`, with the controller's rulings of 2026-10-25.

**Measured costs** (2026-10-25, this machine, one Lune process; probes deleted after use; fresh `CreateState()`):

| call | µs per call | note |
|---|---|---|
| `ServerTick.step(state, 1, ctx)` | 0.72 | no auto-fish or auto-upgrade |
| TrainingSync via `Stubs.dispatch` | 31.9 | handler 2.95 + AchievementChecker 27.0 |
| GoFishing via `Stubs.dispatch` | 38.5 | about 146,000 Beli per cast with the streak bonus |
| story fight via dispatch (InitFight + TakeTurns, fresh state) | 608 | 12.1 turns, stage 1, win 18.0% of 400 |
| Reroll via dispatch | 184 | |
| BuyUpgrade via dispatch | 10.3 | |
| one AFK online hour (reviewer's probe) | 32,500 | 40,300 with AutoFish; 124,000 with AutoUpgrade owned, even when nothing is affordable |

- **Per simulated player-day at faithful cadence** (estimates from the rows above; P4.11's pilot measures them before the full run): casual 0.027 s, regular 0.165 s, spender 0.18 s, idlerRolls 0.30 s, idler 0.36 s (AutoFish bought with gems), active 0.41 s.
  - Once AutoUpgrade is owned, each Heartbeat step costs about 34 µs more, even when nothing is affordable. An owner's idler-day rises to about 1.3 s. Only idlerAuto can own it (Profiles).
- **Decision: no shortcut.** Faithful cadence is affordable, so no closed form replaces any step. Smaller option not built: macro-stepping ServerTick between events.
- **Decision: real fights for every fight kind** (story normal, boss, mechanic boss, dungeon floor). A fight costs 0.61 ms, about a third of an active hour's cost; the phase-3 model would save about 20% of CPU at a fidelity cost.

**Baseline size estimate** (n = 200 per key; minmaxer keys at n/2):

| key | horizon (days) | players | CPU |
|---|---|---|---|
| active | 14 | 200 | 1,148 s |
| regular | 42 | 200 | 1,386 s |
| idler | 42 | 200 | 3,024 s |
| idlerRolls | 42 | 200 | 2,520 s |
| idlerAuto | 42 | 200 | 3,024 s, up to 10,920 s if every player owned AutoUpgrade from day 1 |
| casual | 120 | 200 | 648 s |
| spender | 42 | 200 | 1,512 s |
| minmaxer (5 strategies) | 42 | 5 × 100 | 3,465 s |
| **total** | | | **16,727 s ≈ 4.6 h CPU ≈ 1.55 h on 3 shards** (upper bound with the AutoUpgrade uplift: 24,623 s ≈ 6.8 h CPU ≈ 2.3 h) |

- idlerAuto needs 400 credits saved, about 8-9 rebirths, so ownership comes late if at all. The base figure assumes none; the bound assumes all from day 1.
- Each p10-stability doubling (§11, P4.11) doubles the run. The cap of n = 800 per key is about 18.5 h CPU, or 6.2 h on 3 shards. P4.11 checks each doubling and the cumulative night budget before it starts.
- The harnesses add under 10 s: 2,000 fight-1 players, one Battle Pass AFK run, and 60 fishing runs (20 seeds × 3 reaction times).

**Commands** (repo root, Git Bash): `lune` = `/c/Users/silje/Tools/lune/lune.exe`.
- A test: `lune run tools/sim/lune/run.luau tools/tests/<file>.luau`. The verdict is its last line.
- All Lune checks: `bash tools/tests/run-lune.sh`.

## Global Constraints

- The main plan's Global Constraints and phase 2's and phase 3's Lune conventions apply: agent-context first, explicit commit pathspecs, `.luau` for Lune-only scripts, stamps from a clean tree (`tools/sim/out` does not count as dirty).
- **Branch and dependencies.** Phase 4 runs in parallel on its own worktree branch, `economy-phase4`. Each task starts when its inputs are on that branch, merged in by the controller:

  | task | needs |
  |---|---|
  | P4.1 | P3.1 (generalized `mutate.luau`) and phase 1 |
  | P4.2 | P4.1 |
  | P4.3 | nothing |
  | P4.4 | P4.1, P4.3 |
  | P4.5 | P2.3, P2.5, P4.4 |
  | P4.6 | P4.5 and P3.2 merged in |
  | P4.7 | P2.1, P2.4, P3.1 and the Trace schema (its tests are synthetic; no P3.2) |
  | P4.8 | P4.6, P4.7 |
  | P4.9 | P4.8, plus P3.4 and P3.7 merged in |
  | P4.10 | P4.9 and a free Studio |
  | P4.11 | `economy-overhaul` merged into `economy-phase4` after P2.12 and before Step 1 (the final `model.lua`: knobs, `K.types`, `shopBuy`, `rebirthContext`); never overlapping P3.9's 3-core runs |

  `run-lune.sh`, `mutate.luau`, `.gitignore` and `docs/STATUS.md` item 11 are union-merged with both other branches, as phase 3 does.
- **No game code changes.** Nothing under `src/` is created or edited, and no temp file is written there (Rojo syncs it and crashed once on stray files). Game bugs go to "Notes for the phase-5 defect list".
- **The owner's save is untouched.**
  - Every simulated player starts from a fresh `CreateState()`, which the real `DataService.load` returns for an unknown key from the in-memory DataStore shim.
  - Nothing reads or writes a Studio DataStore.
  - The Studio spot-check (P4.10) runs with every Lune-only option off. It never calls a DataStore or a web API, never yields, restores Clock and Rng in all cases, and asserts real time at the end.
- **No purchases on the live game.** Spender grants go through the real `MarketplaceHandler` callbacks, fired by the Lune MarketplaceService shim. `checkGamepasses` runs only when `env.marketplace` is set.
- **Faithful cadence.** The constants in Shared definitions reproduce ServerMain's Heartbeat, the client's TickLoop sync grid, the client's dungeon auto-fight loop, ActionRouter's limits and the AFK rejoin. Any deviation from the live cadence is a named shortcut in the code (`-- shortcut: <limit>, <when to upgrade>`) and is listed in this plan.
- **Randomness.**
  - Game code draws only from `Rng`, seeded once per player with `Rng.seed(playerSeed)`.
  - Behaviour choices draw only from the player's own `Random.new(behaviorSeed)`.
  - Every run ends with `Stubs.restore()`.
- **Fight policy.**
  - Story turns send `{Type = "TakeTurn", SkillIndex = 1}`, so the resolver picks the skill (phase 1 replay, phase 3).
  - Dungeon turns send the skill the client's dungeon auto-fight picks.
- **Statistics (§11).**
  - The batch size is raised until p10 moves by less than 5% between two seed batches.
  - One `Rng` stream per player gives common random numbers.
  - The paper-model and analytic predictions are written to `predictions.json` before any player is simulated.
  - Every output is stamped with the commit, the knobs and a hash of `src/`.
- **Criteria are never bent.** Each acceptance row's band is fixed in this plan. A miss is reported with the true number and a flag; neither the simulator nor the band changes to make it pass.
- **Tests.**
  - Each phase-4 test is a Lune-only `.luau` file under `tools/tests/`. It returns one string whose last line is exactly `ALL PASSED`, `<N> FAILED: <names sorted>` or `ERROR: <msg>`.
  - Each test is an entry in `tools/tests/run-lune.sh` and has 2-3 mutants in `tools/sim/lune/mutate.luau` (P3.1's `{name, file, test, find, replace, kills}` form, so a mutant can only target a module the test loads from its path argument). Phase-4 entries are `strict` (P4.1): only a `FAIL <kills>:` line kills them, never a load error. The implementer writes the find/replace strings; the plan fixes each mutant's intent and the test it kills.
  - Modules load in tests as `local p = ...; local M = if type(p) == "string" then require(p) else require("../sim/<module>")`.
  - `phase4_parity` (P4.10) is exempt from the mutant rule, as P3.8 is.
- **Modules are plain Luau.**
  - `progression.lua`, `ledger.lua`, `behavior.lua`, `metrics.lua`, `baseline.lua` and `players/*.lua` use no `@lune/*` and no file IO, and require each other only through literal relative paths, so Studio's bundler can inline them (P4.10).
  - Lune-only features are reached through `shared.rbx` and the `_Sim*` shim members, and only when the env options ask for them.

## Review Focus

1. **A session ends during an activity.** A dungeon run or a fight can still be active at logout or at an AFK rejoin. The real `DataService.save` strips `Combat` and `Dungeon.ActiveRun`, so the run's undelivered drops and rerolls are lost exactly as live (floor Beli and Bounty were already paid). The behaviour retreats before a planned logout. Test `logout_mid_dungeon_loses_run_like_live` (P4.4).
2. **Two events within 0.15 s.** A sync tick and a player action can land within 0.15 s of each other. The later one is dropped exactly as ActionRouter drops it, and the drop is counted. A dropped cast or turn is resent 0.15 s later. The ledger still balances. Tests `router_collision_drops_later` (P4.4) and `rate_limited_turn_resent` (P4.6).
3. **UTC midnight inside a session.** Playtime and daily tasks reset on the first Heartbeat after midnight; claims after it use the new day's tasks; the streak's 23 h window is measured from the claim time. Tests `midnight_inside_session` (P4.4) and `claims_across_midnight` (P4.5).
4. **Balances past 2^53.** Today's game reaches about 6e15 Beli. The ledger's identity is exact below 2^53 and checked to a relative 1e-12 above it, and the first crossing is recorded as a number-range finding instead of failing the run. Test `ledger_above_2p53_tolerant` (P4.3).
5. **Rebirth during an active crew mission and dungeon run.** No handler error; the mission and the run are gone after the wipe (agent-context: "Also lost"); the ledger attributes the wipe; the behaviour never tries to collect the vanished mission. Test `rebirth_with_active_mission` (P4.5).

## Shared definitions (all tasks use these)

**Cadence constants** (`Progression.CONST`, `Behavior.CONST`; sources in the right column). Engine time `p.t` is seconds since T0; `Clock.now() = T0 + ⌊p.t⌋`.

| constant | value | source / ruling |
|---|---|---|
| T0 | 1799020800 (2027-01-04 00:00:00 UTC) | Ruling: outside every LiveContent event window (all are in 2026 or 0..0), so the baseline has no events, as live today |
| HEARTBEAT | 1 s | ServerMain economy gate `os.clock() − last ≥ 1.0`; shortcut: live fires on the first frame past 1.0 s (mean about 1.008 s, up to 1.017 s), the sim uses 1.000 s, so playtime and gems run up to 1.7% fast |
| SYNC grid | ticks at login + k·SYNC, SYNC = 5 + 1/120 s | TickLoop `syncAccum >= 5` on 60 Hz frames (mean overshoot 1/120 s); the accumulator is zeroed every tick whether or not a sync is sent, so the grid keeps its phase until the client restarts (login, AFK rejoin) |
| sync at a tick | TrainingSync `{DeltaTime = SYNC}` unless `state.Combat.IsDungeon`; a tick while IsDungeon is skipped and its time is lost | TickLoop ~127-138 |
| post-loss suppression | a lost auto-fight run leaves `Combat = {Active = false, IsDungeon = true}` and the client sends nothing more, so syncs stay off until the next story InitFight, a relog or an AFK rejoin | ActionDungeon ~542-544, PageFight ~2560-2571, StateWatcher ~239-242/347-352 |
| Jobs-page instant sync | not sent | Ruling: simulated players are never on the Jobs page (LiveUpdaters' DeltaTime = 0 sync) |
| SHOP | refresh at T0 + 300k while online | ServerMain's server-wide timer (entry item 3); ruling: phase 0 at T0 |
| AFK rejoin | at the first sync tick ≥ 1080 s after the last input: TrainingSync (unless IsDungeon), then logout, then login 10 s later | TickLoop ~38/140; gap 10 s = Ruling (same-server teleport) |
| router | global 0.15 s; per-action Reroll 1.0, BuyUpgrade 0.5, RefreshShop 30, DeployCrewMission 2.0, CollectCrewMission 1.0, BuyShopItem 0.5, ClaimEventReward 1.0 | ActionRouter.lua, parsed at runtime (P4.1); a per-action refusal still takes the global slot; no previous action counts as allowed |
| tie order at one instant | Heartbeat, shop refresh, sync, player action | Ruling (exact ties are rare with sub-second times) |
| network latency | 0 | shortcut: the client's actionPending wait is not modelled |
| `castReactionSec` | 0.5 | Ruling: cast every cooldown + 0.5 s (5.5 s at base); fishEarly also reports 0 s and 1.0 s |
| `storyTurnSec` / `storyFirstTurnSec` | 1.8 / 0.5 | CombatView.lua: a resolved round locks input (~661) until the enemy answer at 0.65 s plus 0.7 s (~685, ~706), then a 0.5 s click (Ruling); round 0 has no lock, so the first turn is the click alone (fix round 1 of P4.6; the old PageFight timeline is dead code, PageFight ~915-925 routes every fight in progress to CombatView) |
| `fightGapSec` | 2.0 | Ruling: result screen; also covers InitFight's 1 s rule; tutorial fight 1 retries after it |
| `dungeonTurnSec` / `dungeonFirstTurnSec` | 1.5 / 0.6 | CombatView.lua ~727-738 dungeon auto-fight `task.delay(round > 0 and 1.5 or 0.6, ...)` (PageFight ~3303-3356 never runs) |
| `dungeonFloorGapSec` | 2.0 | PageFight auto-advance delay |
| `skipTurnSec` | 1.5 | CombatView.lua ~737: `__skip__` from the same delayed callback when every skill is cooling down (never at round 0) |
| `actionGapSec` | 0.3 | Ruling: ≥ the 0.15 s router limit; per-action cooldowns respected on top |
| `resendSec` | 0.15 | a rate-limited cast or turn is resent once after it and is not counted as a round |
| `fishBlockSec` | 60 | Ruling: decisions are re-taken every fishing minute |
| `retryMinSec` / `retryMaxSec` | 60 / 600 | Ruling: frontier retry rule (P4.5) |
| `dungeonMaxMin` | 15 | Ruling: retreat after the floor that ends past 15 min |
| `noNewActivitySec` | 60 | Ruling: no activity starts within 60 s of the active segment's end; a running fight finishes |

**Seeds** (fixed; disjoint from every phase-2 and phase-3 range, which end below 9,000,000):

| use | `Rng.seed` | behaviour `Random.new` |
|---|---|---|
| player i of profile key k | 10,000,000 + 100,000·k + i | 20,000,000 + 100,000·k + i |
| fight-1 harness player j | 30,000,000 + j | none |
| Battle Pass AFK harness | 30,500,000 | none |
| fishing harness j | 30,600,000 + j | none |
| test fixtures | 1-999 | 1-999 |

- Profile keys k: 1 active, 2 regular, 3 idler, 4 casual, 5 spender, 6-10 the minmaxer's fishOnly, dungeonFirst, instantRebirth, neverRoll and repeatFarm, 11 idlerRolls, 12 idlerAuto.
- **User ids:** player i of key k is −(10,000,000 + 100,000·k + i); harness players use −(30,000,000 + …). No real player has a negative id.

**Profiles** (`tools/sim/players/<name>.lua`, each returns a table; `Progression.profile(key)` merges a strategy's overrides; the profile modules are required by literal paths):

| key | `typeName` (Model) | `horizonDays` | `dungeonRunsPerSession` | `rebirthStuckMin` | `rolls` | `gemPolicy` | extra |
|---|---|---|---|---|---|---|---|
| active | active | 14 | 2 | 30 | true | value | |
| regular | regular | 42 | 1 | 30 | true | value | |
| idler | idler | 42 | 0 | 30 | true | value | |
| idlerRolls | idler | 42 | 0 | 30 | true | rollsOnly | |
| idlerAuto | idler | 42 | 0 | 30 | true | value | `saveForAutoUpgrade = true` |
| casual | casual | 120 | 0 | 10 | true | value | |
| spender | regular | 42 | 1 | 30 | true | value | `purchases` below |
| minmaxer:<strategy> | regular | 42 | 1 | 30 | true | value | `strategies` below; n/2 players per strategy |

- Rulings on the profiles:
  - The schedules (active and AFK hours, sessions per day) are the paper model's `K.types` via `Model.schedule(Model.knobs(), typeName)`: base knobs, not a checkpoint-1 proposal.
  - Horizons cover each type's §7 final-arc target with margin (active 7 → 14, regular 21-28 → 42, idler 35 → 42, casual 90 → 120).
  - `rebirthStuckMin` counts active minutes stuck at the frontier.
  - No skipped days: `Model.schedule` has none.
  - The day offset (UTC time of the first session) is uniform in [0, 86400) from the behaviour stream, recorded in the trace.
  - idlerRolls is the controller's gem ruling: the same idler with gems spent only on reroll packs, never on Auto Fish. AFK auto-fish is the biggest lever in today's baseline.
  - idlerAuto tests phase 2's "AutoUpgrade is worth 0" ruling without changing idler's like-for-like shop. It holds every credit until it can buy AutoUpgrade (400), then follows `Model.shopBuy`.
    - Credits come only from rebirths (10·N, +5 with the Rebirth Credit Boost upgrade), so 400 needs about 8-9 rebirths.
    - AutoUpgrade has no off switch and spends Beli every online second with no reserve (ServerTick ~318-350), so it can delay rebirths.
- **Spender package** (§2 "any behaviour plus Robux"). The Robux prices live on Roblox, not in code, so the package is defined by contents and reported with its product count for the owner to price: one Captain's Bundle plus 3 passes, then 28 reroll products a week.
  - Day 1, at the first decision after the tutorial: product "Captain's Bundle" (10 rolls per category, 2x Beli, +1 Crew Slot), game passes "Auto Fish", "VIP" and "BattlePassPremium".
  - Every day, at the first decision: one "<Category> Reroll x1" product per category (+5 rolls each).
  - The first product triggers the real first-purchase bonus (+5 each, +50,000 Beli).
- **Minmaxer strategies** (§8 "single-activity and exploit strategies"); each is its own profile key with its own seeds:
  - `fishOnly`: `dungeonRunsPerSession = 0`.
  - `dungeonFirst`: once a dungeon is unlocked, a dungeon run replaces every fishing block; the frontier fight still comes first.
  - `instantRebirth`: `rebirthStuckMin = 0`.
  - `neverRoll`: `rolls = false`, so reroll packs are worth 0 to its gem rule.
  - `repeatFarm` (§10 exploit: first-clear Beli and Bounty without clearing): each frontier stage is first fought with `Repeat = true`. Each win is "winnable" evidence; after 5 such wins the stage is fought normally to clear it. A loss falls back to the normal retry rule.

**Ledger** (`tools/sim/ledger.lua`). The currencies are Beli `Stats.Beli`, Bounty `Stats.Bounty`, Gems `Currency.Gems`, Credits `Currency.RebirthCredits`, and the four `Rerolls.*`.

`Ledger.LABEL_OF[actionType]` maps every action the behaviour can send to a label:

| label | actions or calls | attribution |
|---|---|---|
| `step` | ServerTick.step | Gems → gemTick. When `FishCaught` rose: Beli = `Fishing.LastCatchBeli` → autoFish, the rest of ΔBeli → autoUpgrade; rerolls → autoFish |
| `login` | ServerTick.onLogin | When `_returnGift` is a new table (identity differs from before; the count can reset with the 28-day window): its Beli and per-category Rerolls → returnGift. The rest of ΔBeli → offline |
| `logout`, `saveRoundTrip`, `refreshShop` | PlayerRemoving, the DataService round trip, ServerTick.refreshShop | must be 0 for every currency (else the run fails) |
| `sync` | TrainingSync | Beli → job, Bounty → passiveBounty, Bloodline → bloodlineTimer |
| `jobSwitch` | StartJob | Beli → jobSwitch (the old job's pay on a switch, ActionJobs ~24-38) |
| `fish` | GoFishing | fishing |
| `fight:first`, `fight:repeat`, `fight:boss`, `fight:repeatFlag` | TakeTurn | the engine picks from `state.Combat` before the call: boss first clear, normal first clear, repeat of a cleared stage, `Repeat = true` on an uncleared stage |
| `dungeon` | DungeonTakeTurn, RetreatDungeon | dungeon |
| `crewFee`, `crew` | DeployCrewMission, CollectCrewMission | crewFee (negative), crew |
| `streak`, `playtime`, `challenge`, `battlePass`, `tutorial`, `eventReward` | ClaimDailyStreak, ClaimPlaytimeReward, ClaimDailyTask, claimBattlePassFree/Premium, CompleteTutorial, claimEventReward | as named |
| `roll` | Reroll | roll (negative rerolls) |
| `upgrade`, `gearShop`, `gemShop`, `rebirthShop` | BuyUpgrade, BuyShopItem, BuyWithGems, BuyRebirthShopItem | gemShop: gems out, rerolls or Beli in |
| `rebirth` | Rebirth | ΔBeli and ΔBounty → rebirthWipe; Credits and rerolls → rebirth |
| `robux` | `p:purchase` | robux |
| `none` | InitFight, FleeCombat, InitDungeon, InitDungeonFight, ToggleAutoFight, EquipItem, EquipCrew, EquipSkill, SwitchTraining, StoreStash, SwapStash, ParadiseRebirth | every currency must stay 0 from before to mid, or the run fails |

- **Every dispatch:** the change from `afterHandler` (mid) to return goes to achievement (AchievementChecker rewards).
- **Sign rules** (`Ledger.SIGNS`; a violation is a **finding**, recorded, not a failure):
  - every income source ≥ 0;
  - crewFee, upgrade, gearShop, roll, rebirthShop, autoUpgrade, rebirthWipe ≤ 0, and gemShop gems ≤ 0;
  - autoUpgrade is 0 unless `RebirthShop.AutoUpgrade`.
- **Exact rules** (findings too):
  - a `sync`'s job Beli is 0 or exactly ⌊`Jobs.Reward` × `_BeliMult` × 1.42^arcsCleared⌋ (no event is active at T0);
  - a crewFee happens only when a new `Crew.Missions` entry appears. ActionCrew ~88-100 takes the fee before the already-deployed check.

**Trace** (one per player; one JSON line in the runner's output). `Tm = {t = seconds since T0, on = online seconds, act = active seconds}`. Sparse numeric maps use string keys.

```lua
Trace = {
  v = 1, key, profile, strategy?, index, seed, behaviorSeed, dayOffsetSec, horizonDays,
  firstFight = {won, rounds, hpLeftFrac},                 -- the save's first story fight
  firsts = {[key] = Tm},   -- firstWin, firstUpgrade, firstJob, firstRoll, tutorialDone, firstFish, firstSkill, firstBoss,
                           -- firstDungeon, firstCrew, firstRebirth, paradise, final, bpTier30, allLuckX3, autoUpgrade
  segments = {{start = Tm, heldBeli, incomePerH, firstFight = {damage, maxHP}?}},  -- per active segment: Beli held at its
                           -- start (the AFK-investment lag) and the power at its first frontier fight
  arcs = {["k"] = Tm},                                    -- first clear of arc k's boss, any run, k = 1..18
  rebirths = {{tm = Tm, frontierG, credits}},
  stages = {{run, g, arrive = Tm, clear = Tm, attempts, losses, replay}},  -- every first clear per run
  fights = {["g"] = {attempts, wins, roundsWin, roundsLoss}},
  good = {{act, arc}},                                    -- good moments during active play
  sessions = {{start = Tm, stop = Tm, gains}},            -- gains = stage clears + upgrades bought + rolls
  rolls = {[category] = {{act, rank, pityBefore, hardPity = {L, M, S}}}},  -- rank: Common 1 .. Secret 7
  ledger = {start, final, rows = {{period, segment, source, currency, amount}}, firstAbove2p53?, findings = {...}},
  days = {{d, arc, g, beli, bounty, gems, credits, rebirths, physical, damage, maxHP, bpTier, pity = {4}, luck = {4},
           onlineSec, activeSec, incomeBeli, maxedAll, eff = {best, worst, n}?}},
  logouts = {{tm = Tm, hooks24, hooks4}},
  activity = {["d"] = {fish, fight, dungeon, idle}},      -- active seconds per activity
  fishing = {byName = {[catch] = n}, arc0 = {casts, beli, sec}},
  offline = {{tm = Tm, awaySec, beli, jobRate, beliMult, capped}},
  maxima = {beli, bounty, price},                         -- §7 number range
  counts = {actions, rejected, rateLimited, resent, syncs, syncsDropped, syncsSkippedDungeon, rejoins, overrunSec},
  errors = {strings},   -- handler errors and unexpected shim misses; a non-empty list fails the run
}
```

- Ledger rows are summed per (period, segment, source, currency).
- Periods (`Ledger.PERIODS`): day 1, 2-7, 8-14, 15-28, 29-56, 57+.
- Segments: active, afk, offline (offline pay is tagged offline).
- Bands (Model.stages' band field): arcs 1-3, 4-9, 10-13, 14-18.
- Band maxima in online hours, for the type's own schedule (phase 2 P2.6's wallMaxH rule): 5/60, sessionH, onlineH, 3·onlineH.

---

### Task P4.1: Lune runtime and stubs for simulated players (entry items 1, 4, 6, 7, 8, 9)

**Files:**
- Modify: `tools/sim/lune/rbx.luau`, `tools/sim/lune/run.luau`, `tools/sim/lune/parity.luau`, `tools/sim/stubs.lua`, `tools/tests/run-lune.sh`, `tools/sim/lune/mutate.luau`
- Create: `tools/tests/sim_runtime.luau`

**Interfaces:**
- Consumes: `ActionRouter.lua` text, `MarketplaceHandler`, the real `DataService`, `Stubs.services()`.
- Produces (rbx.luau):
  - **Players:**
    - `Players:GetPlayerByUserId(id)` returns the registered player or nil.
    - `Players:GetPlayers()` returns the registered players sorted by UserId.
    - `Players:_SimRegister(p)` errors on a duplicate UserId; `Players:_SimUnregister(p)`.
  - **RunService:** `RunService:IsRunning()` returns true.
  - **MarketplaceService:**
    - `.PromptGamePassPurchaseFinished`: `:Connect(fn)` appends, `:_SimFire(player, passId, purchased)` calls the connected functions in order.
    - `.ProcessReceipt` is settable and readable.
    - `:UserOwnsGamePassAsync(userId, passId)` reads an owned registry set by `:_SimSetOwned(userId, passId, owned)`.
    - `:PromptGamePassPurchase` and `:PromptProductPurchase` raise a shim error (purchases go through `p:purchase`).
  - **Enum:** a global with `Enum.ProductPurchaseDecision.PurchaseGranted` and `.NotProcessedYet` as distinct values; every other member is a shim error.
  - **DataStoreService:** `:GetDataStore(name)` returns `{GetAsync(key), SetAsync(key, value)}` over an in-memory map. `SetAsync` stores a deep copy and errors on NaN, ±inf, functions or non-string/number keys. `GetAsync` returns a deep copy or nil.
    - shortcut: keys keep their types; Roblox turns number keys of non-array tables into strings. Upgrade if the Studio check of defect note 7 shows a tier claimed twice.
  - **`shared.rbx`** = `{misses = {[message] = count}, expected = EXPECTED_MISSES, warnings = {[first 80 chars] = count}, quietWarn = function(on)}`. Every shim error is counted in `misses` before it is raised; the shim keeps its own reference to the `misses` table, so a test that sets `shared.rbx = nil` cannot break the counting. While quiet, `warn` counts instead of printing.
  - **`task.delay`** raises a shim error (no scheduler; no server path the simulator runs uses it).
  - **`EXPECTED_MISSES`**: the misses the golden replay produces inside game pcalls, each with a one-line reason, filled by the implementer. `run.luau` prints unexpected misses to stderr at exit.
- Produces (stubs.lua):
  - `Stubs.registerPlayer(player)` and `Stubs.unregisterPlayer(player)`. Lune only; in Studio they error with "registerPlayer needs the Lune runtime". `Stubs.player` stays unregistered by default, so the golden replay and phase-1 tests keep "nobody found".
  - `Stubs.routerLimits(): {minInterval: number, cooldowns: {[actionType]: number}}`, parsed from `require("../../src/ServerScriptService/Server/ActionRouter.lua?raw")` (Studio's bundler inlines `?raw` too). A parse failure errors with the missing name.
  - `mutate.luau` (P3.1's runner, extended): both require rewrites run in ONE pass, replacing P3.1's single gsub: `string.gsub(mutant, 'require%("(%.%.?/)', 'require("../../%1')`, so `./x` becomes `../.././x` and `../../src` becomes `../../../../src` (two separate gsubs would rewrite `./` twice). The mutant sits two folders deeper in `tools/sim/out/mutants/`, and `stubs.lua` reaches `src/` through `../../`.
    - Entries gain `strict` (default false, so every phase-2 and phase-3 entry keeps working). Every phase-4 entry sets `strict = true`: it counts as killed only by a line starting `FAIL <kills>:`. An `ERROR:` footer or a crash prints `FAIL mutant_<name>: killed by an error, not by <kills>`. So every phase-4 test prints one `PASS <name>` or `FAIL <name>: …` line per check, as model_math does; a footer alone reads as "survived".
  - `Stubs.newGate(limits): Gate`, with `gate:allow(userId, actionType, t: number): boolean, reason?` (`"min_interval"` or `"cooldown"`) and `gate:reset(userId)` (ActionRouter.cleanupPlayer).
    - The rules are the router's: the global last time is updated before the per-action check; a refusal by the global check updates nothing.
    - No previous action counts as allowed: the router's `or 0` default is harmless only because live `tick()` is about 1.7e9.
  - `Stubs.dispatch(state, action, player, services, hooks?)`: when given, `hooks.afterHandler(state)` runs once after a successful handler, before the `_handledUpdate` return and before the achievement block. Without hooks, behaviour is byte-identical to today.
- Produces (run-lune.sh and parity.luau):
  - Helper `pinned <name> <pinned last line> <lune args...>`. It prints `XFAIL name` (a pass) when the last line equals the pin, else `FAIL name: <line> (expected: <pin>)`.
  - Entries `sim_runtime`, `sim_smoke` and `servertick`, each expected to end `ALL PASSED`.
  - Entry `timestep`, pinned to the exact Server pin in `known-failures.txt`: `6 FAILED: timestep_auto_fish,timestep_auto_upgrade,timestep_bloodline_timer,timestep_gem_tick,timestep_job_pay,timestep_passive_bounty`.
  - Entry `parity` (`run tools/sim/lune/parity.luau`, run directly). parity.luau's footer becomes the named-failure form `<N> FAILED: <names sorted>`.

- [ ] **Step 1: Write the failing test** `tools/tests/sim_runtime.luau`:
  - **Players and RunService:**
    - `players_registry`: `GetPlayerByUserId(-10100001)` is nil before registering, the player after, nil after unregistering; `GetPlayers()` is sorted by UserId.
    - `players_duplicate_register_errors`.
    - `is_running`: `game:GetService("RunService"):IsRunning() == true`.
  - **Marketplace:**
    - `marketplace_receipt_grants`:
      - Setup: `MarketplaceHandler.init(services)`; a registered player whose fresh state is in `services.DataService`.
      - Call: `ProcessReceipt({PlayerId, ProductId = ProductIds["Fruit Reroll x1"], PurchaseId = "t1"})`.
      - Expected: it returns `PurchaseGranted`; `Rerolls.Fruit` = 1 + 5 + 5 = 11 (default 1, the first-purchase bonus, the pack); Beli += 50,000; `FirstPurchaseBonus = true`.
    - `marketplace_receipt_once`: the same PurchaseId again changes nothing and still returns `PurchaseGranted`.
    - `marketplace_gamepass_finished`:
      - `_SimFire(player, GamepassIds["2x Beli"], true)` sets `Gamepasses.DoubleBeli = true`.
      - `_SimFire(player, GamepassIds["BattlePassPremium"], true)` leaves `BattlePassPremium` falsy. This pins defect note 2.
    - `checkgamepasses_reads_owned`: after `_SimSetOwned(uid, GamepassIds["BattlePassPremium"], true)`, the real `MarketplaceHandler.checkGamepasses` sets `BattlePassPremium = true`.
  - **DataStore round trip** (the real DataService):
    - `datastore_roundtrip`:
      - Setup: save a state with `Combat = {Active = true}`, `Dungeon.ActiveRun = {Floor = 3}`, `Currency._gemAccum = 37`, Beli 1234.
      - Expected after `load`: `Dungeon.ActiveRun == nil`; `Currency._gemAccum == nil`; Beli 1234; `Combat` deep-equals `CreateState().Combat` (nil when the default has none); no table is shared with the saved state.
    - `datastore_new_user_fresh`: `load` for an unknown UserId deep-equals `CreateState()`.
    - `datastore_refuses_nan`: `SetAsync("k", {x = 0/0})` errors; `DataService.save` of a state with NaN Beli returns false.
  - **Router gate** (all times relative to 0):
    - `router_limits_parsed`: equals `{minInterval = 0.15, cooldowns = {Reroll = 1.0, BuyUpgrade = 0.5, RefreshShop = 30.0, DeployCrewMission = 2.0, CollectCrewMission = 1.0, BuyShopItem = 0.5, ClaimEventReward = 1.0}}`.
    - `gate_rules`:
      - GoFishing at 0 (no previous action) is allowed; TrainingSync at 0.10 is refused (`min_interval`); TrainingSync at 0.16 is allowed.
      - Reroll at 1.0 is allowed. Reroll at 1.5 is refused (`cooldown`) but takes the global slot, so TrainingSync at 1.6 is refused (`min_interval`). Reroll at 2.0 is allowed.
      - After `reset(uid)`, Reroll at 2.05 is allowed.
  - **Dispatch hook:** `dispatch_hook_order`. A fresh state's first GoFishing: the hook sees `FishCaught == 1` and no `Achievements.fish_catch`; after dispatch, `fish_catch` is set. If the achievement data differs, use the first achievement a first cast earns and say so in the commit.
  - **Shim plumbing:**
    - `task_delay_errors`.
    - `misses_counted`: `pcall(function() return game:GetService("Players").Nope end)` adds a `shared.rbx.misses` key containing `Nope`.
    - `warn_quiet`: with `quietWarn(true)`, `warn("x")` prints nothing and counts once.
- [ ] **Step 2:** Run `lune run tools/sim/lune/run.luau tools/tests/sim_runtime.luau`. Expected: FAIL (the members are missing).
- [ ] **Step 3: Implement** the shims and stubs above, adding only what the tests, `sim_smoke`, `servertick`, `timestep` and the replay touch. Extend `mutate.luau` (the `../` rewrite and `strict`). Add the mutants (all in `tools/sim/stubs.lua`, test `sim_runtime.luau`, `strict = true`; each must print `PASS mutant_<name>` from a `FAIL <kills>:` line, which proves the mutant loaded):
  - `gate_ignores_cooldowns` (the per-action table is skipped). Kills `gate_rules`.
  - `refusal_keeps_global` (a per-action refusal no longer updates the global time). Kills `gate_rules`.
  - `router_limits_drop_one` (the parser keeps one cooldown fewer). Kills `router_limits_parsed`.
- [ ] **Step 4: Parity.**
  - In `parity.luau`, `random_matches_studio` passes only when the refused set is exactly `{"seed 9007199254740992"}`. The script prints `shared.rbx.misses` and uses the named-failure footer.
  - Run `lune run tools/sim/lune/parity.luau`. Expected: `ALL PASSED`, and the hash is still `66cac6a262cf3922`; any change means the hook or the registry leaked into default behaviour.
- [ ] **Step 5:** Add the run-lune entries and run `bash tools/tests/run-lune.sh`. Also check that one existing phase-3 entry (e.g. `fight_shared_enemy`) still prints a named-test kill, not "the run errored", after the one-pass require rewrite.
  - Expected: every entry PASS, `XFAIL timestep`, and every mutant killed.
  - If Lune's timestep line differs from the Studio pin, stop and report: that is a parity gap, not a new pin.
- [ ] **Step 6:** Commit `git add tools/sim/lune/rbx.luau tools/sim/lune/run.luau tools/sim/lune/parity.luau tools/sim/stubs.lua tools/tests/sim_runtime.luau tools/tests/run-lune.sh tools/sim/lune/mutate.luau && git commit -m "Phase 4: Lune runtime for simulated players (Players registry, Marketplace and DataStore shims, router gate, dispatch hook)"`.

### Task P4.2: The golden replay covers every remaining system (entry item 10)

**Files:**
- Modify: `tools/sim/replay.lua`, `tools/tests/golden/replay.txt`

**Interfaces:**
- Consumes: P4.1, which leaves the hash unchanged, and the `parity` run-lune entry.
- Produces: an extended session and a new pin. Studio confirms the pin in P4.10; until then it is provisional, and phase 5 must not start before P4.10.
- Rulings on the replay:
  - `Replay.T0` becomes 1775092800 (2026-03-29 20:00 UTC). That is 4 h before the welcome_event window ends, so the event claim happens inside the window and the rest of the session outside it.
  - Job pay reads `"beli_boost"`, which is never active, so the window changes no multiplier (spec §10).

- [ ] **Step 1: Extend `SCRIPT`.**
  - Each item is a `must()` unless marked. `must()` only sees RED toasts and handler errors, so each silent handler also gets a state-check setup: a `{setup = "check_<name>"}` that returns `note, ok`, as `relog` does.
  1. **In the first hour:**
     - `{Type = "claimEventReward", EventId = "welcome_event"}`, then `check_event`: `ClaimedEvents.welcome_event` is set.
     - `StartJob` Odd Jobs, `fish()`, `fish()`, `{Type = "ClaimJob"}`. That puts 15 s after StartJob with no sync in between.
     - Then `StartJob` Odd Jobs again: ClaimJob sets `Jobs.Active = false` (ActionJobs ~88), which would stop the auto-job for the rest of the session.
  2. **After the 23 h wait:**
     - `sync(3600)`: dt = 3600, so Physical reaches the Armament unlock.
     - `{Type = "SwitchTraining", TrainingType = "Armament"}`, `sync(5)`, `sync(5)`, then SwitchTraining back to Physical.
     - If Physical is below 10 there, add syncs until it is not, and print the level in the summary.
  3. **Gem shop** (right after item 2, before `{setup = "relog"}`):
     - `{Type = "BuyWithGems", Category = "Product", Item = "Fruit Reroll x1"}`;
     - `{Type = "BuyWithGems", Category = "Gamepass", Item = "Extra Stash Slot"}`;
     - `{Type = "BuyWithGems", Category = "Product", Item = "Skip Tier"}`;
     - `{Type = "claimBattlePassFree", Tier = 1}`, then `check_bp`: `BattlePassClaimed[1]` is odd.
  4. **Dungeon** (after `rebirth_requirements`, before `Rebirth`):
     - `{Type = "InitDungeon", DungeonId = "FishmanFortressDepths"}`;
     - `{Type = "InitDungeonFight"}`, then `check_dungeon`: `Combat.IsDungeon == true`;
     - `{Type = "DungeonTakeTurn"}` until the fight ends (no SkillName, so the resolver picks; at most 150 turns, not must);
     - `{Type = "RetreatDungeon"}` (scripted; the simulated client sends none after a loss, Shared definitions).
  5. **After the rebirth:** `{Type = "BuyRebirthShopItem", Item = "EternalStrength"}` (10 credits from rebirth 1), then `check_shop`: `RebirthShop.EternalStrength == 1`.
  - Update the file header (time, segments, what is hashed).
- [ ] **Step 2:** Run `lune run tools/sim/lune/parity.luau`. Expected: `lune_matches_studio_pin` FAILs, and every other check passes, including no handler errors and every key action and check through. Run it twice: identical hashes.
- [ ] **Step 3:** Pin. Copy the printed "lune pin block" into `tools/tests/golden/replay.txt`. Re-run: `ALL PASSED`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS, including `parity`. There are no mutants for this task: the pinned hash is the guard, and `parity.luau` takes no module argument.
- [ ] **Step 5:** Commit `git add tools/sim/replay.lua tools/tests/golden/replay.txt && git commit -m "Golden replay covers dungeon, Rebirth Shop, gem shop, Haki training, BP claims, ClaimJob and an event window; re-pinned from Lune (Studio confirmation in P4.10)"`.

### Task P4.3: The ledger

**Files:**
- Create: `tools/sim/ledger.lua`, `tools/tests/ledger_math.luau`
- Modify: `tools/sim/lune/mutate.luau`, `tools/tests/run-lune.sh` (add `ledger_math`)

**Interfaces:**
- Consumes: nothing from earlier tasks (pure).
- Produces:
  - `Ledger.CURRENCIES`: the 8 of Shared definitions, each `{name, path}`. Also `Ledger.PERIODS`, `Ledger.LABEL_OF`, `Ledger.SOURCE_RULES` and `Ledger.SIGNS`.
  - `Ledger.new(state): L` records the start balances.
  - `L:tag(day: number, segment: string)` sets the tags for later records.
  - `L:snap(state): Snap` reads the 8 balances, plus a reference to `state._returnGift`.
  - `L:record(label: string, before: Snap, after: Snap, state, mid?: Snap, ctx?)` attributes the change by `SOURCE_RULES[label]`.
    - With `mid` (the afterHandler snapshot), after − mid goes to achievement.
    - It errors on an unknown label, and on a nonzero change where the label requires 0 (`none` before → mid, `logout`, `saveRoundTrip`, `refreshShop`).
    - It checks `SIGNS` and the exact rules; `ctx` carries `jobPay` and `newMission`. Violations append to `findings`.
  - `L:verify(state): boolean, field?`: no balance changed since the last `record`. The engine calls it before every wrapped call.
  - `L:check(state): boolean, message`: per currency, start + income − spend = final. The identity is exact while every balance is below 2^53, and relative 1e-12 above it. NaN or a negative balance fails, naming the field.
  - `L:summary(): {start, final, rows, firstAbove2p53?, findings}`.
- Ruling: Battle Pass XP is not a ledger currency (the tier cap zeroes XP). The trace follows BP tiers in `days[].bpTier` and `firsts.bpTier30`.

- [ ] **Step 1: Write the failing tests:**
  - `ledger_balances_synthetic`: start Beli 100; `sync` +1,000; `upgrade` −300; check passes; final 800; the summary has job +1,000 and upgrade −300.
  - `ledger_unattributed_fails`: Beli changed between records makes `verify` false with field `Beli`, and makes `check` fail.
  - `ledger_step_split`: FishCaught +1, `LastCatchBeli` 5,000, ΔBeli +3,800. Expected: autoFish +5,000, autoUpgrade −1,200, and gems +1 to gemTick.
  - `ledger_login_split`:
    - A new `_returnGift` table `{Beli = 20000, Rerolls = 1}`, ΔBeli 26,000, rerolls +1 each. Expected: returnGift 20,000 Beli and 1 per category; offline 6,000.
    - The same (stale) `_returnGift` table as before puts all of ΔBeli on offline (ServerTick header defect).
  - `ledger_achievement_split`: on a dispatch with mid = after-handler, the Beli from mid to after goes to achievement and the Beli from before to mid to the label's source.
  - `ledger_none_rejects_change`: label `none` with ΔBeli ≠ 0 before → mid errors; with ΔBeli only mid → after it is achievement and passes.
  - `ledger_job_switch`: StartJob with ΔBeli +1,000 goes to jobSwitch.
  - `ledger_rebirth_sinks`: Beli 5e8 → 0 and Bounty 2e6 → 0 go to rebirthWipe; credits +15 and rerolls +5 each go to rebirth; check passes.
  - `ledger_roundtrip_must_be_zero`: a nonzero Δ under label `saveRoundTrip` errors.
  - `ledger_sign_findings`: each of these adds one finding and none fails the run:
    - crewFee with +Beli;
    - autoUpgrade −500 without the perk;
    - a `sync` job Beli of 999 when `ctx.jobPay` = 1,000;
    - a crewFee with `ctx.newMission = false`.
  - `ledger_above_2p53_tolerant`: start Beli 9e15, then `fish` +3e15 → final 1.2e16; check passes; `firstAbove2p53` is set at that record.
  - `ledger_nan_fails` and `ledger_negative_fails`: check fails with "NaN in Beli" / "negative Gems".
  - `ledger_periods`: days 1, 2, 7, 8, 14, 15, 28, 29, 57 map to periods 1, 2, 2, 3, 3, 4, 4, 5, 6.
- [ ] **Step 2:** Run the test. Expected: `ERROR:` (the module is missing).
- [ ] **Step 3: Implement.** Add the mutants:
  - `achievement_not_split` (mid is ignored). Kills `ledger_achievement_split`.
  - `verify_always_true`. Kills `ledger_unattributed_fails`.
  - `login_by_count` (the gift is detected by `ReturnGiftCount` or `_returnGift` presence instead of identity). Kills `ledger_login_split`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS.
- [ ] **Step 5:** Commit `"Phase 4: ledger: every balance change by source, unattributed changes fail, sign and exactness findings"` (explicit pathspecs).

### Task P4.4: The per-player engine at live cadence (entry items 2, 3, 5, 6)

**Files:**
- Create: `tools/sim/progression.lua`, `tools/tests/progression_core.luau`
- Modify: `tools/sim/lune/mutate.luau`, `tools/tests/run-lune.sh` (add `progression_core`)

**Interfaces:**
- Consumes:
  - P4.1: `Stubs.services`, `registerPlayer`, `routerLimits`, `newGate`, `dispatch(…, hooks)`, and the shims.
  - P4.3: `Ledger`.
  - `ServerTick`, `MarketplaceHandler` and the real `DataService` (Lune).
- Produces:
  - `Progression.CONST`: the cadence table in Shared definitions.
  - `Progression.newEnv(opts): Env`, with `opts = {saveRoundTrip = true, registerPlayers = true, marketplace = true, quietWarn = true}`. It builds one `Stubs.services()`, requires the real DataService only when `saveRoundTrip` is set, runs `MarketplaceHandler.init(services)` once when `marketplace` is set, and parses the router limits.
  - `Progression.newPlayer(env, userId, seed): P`. It calls `Rng.seed(seed)`, sets `Clock.set(function() return T0 + math.floor(P.t) end)`, and builds the ledger at the first login.
  - **`P:login(t)`** mirrors RF_LoadData:
    1. `DataService.load` from the store (fresh `CreateState()` for a new player), or the in-memory state when `saveRoundTrip` is false.
    2. `services.DataService.setState`.
    3. When `env.marketplace` is set, `MarketplaceHandler.checkGamepasses`; otherwise `state.Gamepasses = state.Gamepasses or {}`, as replay.lua does. Then `applyBuildBonuses`.
    4. `ServerTick.onLogin(state, ServerTick.awaySeconds(state, Clock.now()), ctx)`, recorded under label `login`.
    5. Register the player (when `registerPlayers`), restart the client (sync grid from t, idle timer from t) and record `trace.offline`.

    It errors when the player is already online.
  - **`P:logout(t)`** mirrors PlayerRemoving: `LastLogoutTime = Clock.now()`, then `DataService.save` into the store (label `saveRoundTrip`, which must be 0), `clearState`, `gate:reset`, unregister. This is entry item 2: the engine writes LastLogoutTime, so offline is paid once per gap.
  - **`P:advanceTo(t)`** processes, in time order with the tie rule, every background event in (P.t, t]:
    - a Heartbeat `ServerTick.step(state, 1, ctx)` at each integer second while online (label `step`);
    - a shop refresh at T0 + 300k while online (label `refreshShop`; entry item 3);
    - a sync tick on the grid: TrainingSync through the gate and dispatch (label `sync`, `ctx.jobPay` for the exact rule), skipped while `state.Combat.IsDungeon`;
    - the AFK rejoin.

    It accumulates `P.onlineSec`, and `P.activeSec` while `P.segment == "active"`.
  - **`P:act(t, action): boolean, err`.** It runs `advanceTo(t)`, then the gate at t. A refusal pushes the state as the router does and returns `false, "rate_limited"`. Otherwise it:
    - dispatches with the afterHandler hook and records the ledger under `Ledger.LABEL_OF[action.Type]` (TakeTurn's label is picked from `state.Combat` first);
    - counts RED toasts as rejected and handler errors in `trace.errors`;
    - resets the idle timer and runs `Stubs.reset()` after reading the call's events.
      - shortcut: an auto-fight DungeonTakeTurn is not a live input but still resets the idle timer. That is harmless while `dungeonMaxMin` (15) < the 18-min AFK threshold; upgrade if a run can exceed 18 min.
  - **`P.income24`**: a ring buffer of 24 online-hour buckets, each holding Beli income per ledger source (positive rows only). It is filled by every ledger record while online and advanced each full online hour.
    - `P.income24:perHour(): number` is the Beli per online hour over the window: the gem rule's I.
    - `P.income24:shares(): {job, fish, crew}` gives the shop ctx's shares.
    - Before 24 online hours exist, it averages over the hours so far; before the first full hour, over the online seconds so far.
  - **`P:purchase(t, kind: "product" | "gamepass", name: string): boolean`** grants through the real MarketplaceHandler (label `robux`):
    - product: `ProcessReceipt` with PurchaseId `"<userId>-<n>"`;
    - game pass: `_SimSetOwned`, then `PromptGamePassPurchaseFinished:_SimFire`.
  - `P.trace`: the Trace skeleton, filled by the engine (counts, offline, errors, ledger, maxima) and by later tasks.
- Rulings on the engine:
  - The ServerTick ctx's player is `P.player` while online and nil offline. Offline, the state is not loaded, so nothing runs (ServerMain only ticks loaded saves).
  - Auto-save every 60 s and leaderstats are not run: they never change the state.
  - `Stubs.events` is reset after every wrapped call, because it would otherwise hold about 0.5 M events per idler.

- [ ] **Step 1: Write the failing tests** (env opts as default unless stated; fresh player logged in at t = 0):
  - `login_fresh_state`: `Stats.Beli == 0`; Rerolls are Bloodline 2, Fruit 1, Style 0, Weapon 0; `Shop.Slots` non-empty with `Shop.RefreshTime == T0 + 300`; `LastLogoutTime == 0`.
  - `heartbeat_and_sync_counts`: idle to t = 600. Expected: `Daily.PlaytimeSeconds == 600`, Gems == 10, `counts.syncs == 119` (⌊600/SYNC⌋).
  - `job_pays_every_second_sync`:
    - Setup: `act(0.3, StartJob "Odd Jobs")`, then idle to t = 1000 (under the 1080 s rejoin threshold).
    - Expected: 199 syncs; JobsCompleted == 99 (syncs 2, 4, …, 198); the ledger's job Beli == 99,000.
    - Registered: `BattlePassXP == 7425` (99 × 75). The same run with `registerPlayers = false` gives XP 0, Studio's behaviour.
  - `bp_afk_online_hours`: StartJob, then AFK until `BattlePassTier == 30`. Expected: the online time is in [13.30, 13.45] h.
    - Reference: 4,800 payments at 108 per 1,081.8 online seconds between rejoins is 48,080 s = 13.36 h online (13.48 h of wall time).
  - `afk_rejoin_cycle`: no input after login; idle to t = 3600. Expected: 3 rejoins (at t = 1081.8, 2173.6 and 3265.4); `onlineSec == 3570` (abs 1e-6); offline pay 0 (away < 60 s).
  - `offline_paid_once_per_gap`:
    - Setup: StartJob; logout at t = 60; login at t = 10,860.
    - Expected: the ledger's offline Beli = ⌊100 × 1.0 × 0.25 × 10,800⌋ = 270,000, with `_BeliMult == 1` asserted first.
    - A second `login` without a logout errors.
  - `router_collision_drops_later`:
    - At sync tick s, `act(s + 0.10, GoFishing)` returns `false, "rate_limited"` and `act(s + 0.16, GoFishing)` succeeds.
    - `act(s' − 0.10, GoFishing)` before the next tick s' makes that sync dropped: `counts.syncsDropped == 1`.
    - The ledger checks out.
  - `dungeon_suppresses_sync`:
    - Setup: a state with Fishman Fortress cleared; InitDungeon, InitDungeonFight; turns until the floor ends; RetreatDungeon.
    - Expected: no sync while IsDungeon (`counts.syncsSkippedDungeon > 0`); the first sync after RetreatDungeon is the next grid tick (login + k·SYNC).
  - `dungeon_loss_keeps_sync_off`:
    - Setup: a weak state that loses floor 1, with no further action for 120 s.
    - Expected: no sync in those 120 s; then a story InitFight → the next grid tick syncs.
  - `shop_refresh_global_timer`: login at t = 100, online to t = 1000. Expected: 3 refreshes, `Shop.RefreshTime == T0 + 1200`.
  - `midnight_inside_session`: login at t = −300, online to t = 600 (no rejoin). Expected: `PlaytimeSeconds == 601` (the steps with now ≥ T0) and `TaskProgress` empty after midnight.
  - `logout_mid_dungeon_loses_run_like_live`: logout with an `ActiveRun` holding `AccumulatedRerolls = {Fruit = 1}`; login. Expected: ActiveRun nil, Fruit rerolls unchanged by the round trip (never delivered), ledger fine.
  - `purchase_product_and_pass`:
    - "Captain's Bundle" sets `DoubleBeli` and `Crew.HasRobuxFourthSlot`; rerolls +15 each (10 + the 5 bonus); Beli +50,000.
    - Game pass "BattlePassPremium": `BattlePassPremium` stays falsy until logout and login, then is true (checkGamepasses).
  - `marketplace_off_never_checks_passes`: with `marketplace = false`, a stub that errors on `UserOwnsGamePassAsync` is never reached at login.
  - `events_reset_per_call`: after 1 h AFK, `#Stubs.events ≤ 10`.
  - `income24_ring`:
    - Synthetic records: job 100 Beli in each of online hours 1-30, fishing 1,000 in hour 30 only.
    - Expected after hour 30: `perHour()` = (24 × 100 + 1,000) / 24; `shares()` = {job = 2,400/3,400, fish = 1,000/3,400, crew = 0}.
    - Hours 1-6 have left the window. After 30 minutes of hour 1 with job 50, `perHour()` = 100 (scaled by the online seconds so far).
  - `clock_reads_floor`: at P.t = 100.7, `Clock.now() == T0 + 100`.
  - `same_seed_same_state`: two scripted 1-hour runs give the same `Replay.hash(Replay.canonical(state))`.
- [ ] **Step 2:** Run the test. Expected: `ERROR:` (the module is missing).
- [ ] **Step 3: Implement** the engine. The event queue is a small binary heap or sorted insert; only Heartbeat, shop, sync and rejoin are background events. Add the mutants:
  - `heartbeat_every_2s`. Kills `heartbeat_and_sync_counts`.
  - `dungeon_sync_not_suppressed`. Kills `dungeon_suppresses_sync`.
  - `logout_keeps_old_lastlogout` (logout leaves `LastLogoutTime` alone). Kills `offline_paid_once_per_gap`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS. The test takes about 1 s.
- [ ] **Step 5:** Commit `"Phase 4: per-player engine at live cadence (Heartbeat, client sync grid, router gate, shop timer, AFK rejoin, save round trip, Robux grants)"`.

### Task P4.5: Behaviour rules

**Files:**
- Create: `tools/sim/behavior.lua`, `tools/tests/behavior_rules.luau`
- Modify: `tools/sim/lune/mutate.luau`, `tools/tests/run-lune.sh` (add `behavior_rules`)

**Interfaces:**
- Consumes:
  - `P:act`, `P:purchase`, `P.state`, `P.trace`, `P.income24` (P4.4);
  - `env.services.PrototypeData`;
  - `Model.knobs`, `Model.shopBuy`, `Model.shopEffects`, `Model.buildLog` and `Model.gearLog` (P2.5), and `Model.gacha` (P2.3).
- Produces `Behavior.CONST`, `Behavior.ACTIONS` (every action type the behaviour can send), `Behavior.fishEV` and these functions.
  - **`Behavior.fishEV(casts, castSec): {evPerCast, ratio}`** is the exact streak chain over today's catch table at arc 0: streak +1 per non-boot catch, −3 per Old Boot, floor 0; bonus 1 + min(0.05·s, 1) on the new streak. The ratio's denominator is Odd Jobs paying 1,000 per 2·SYNC. The gem rule uses it here, and `Baseline.fishChain` (P4.8) reuses it.
  - The action functions act through `p:act`, advance `p.t` by the action spacing, and return the number of actions sent:
  - `Behavior.tutorialStep(state): 1..5`: the client's `Tutorial.getTutorialStep` (5 = done).
  - `Behavior.claims(p, profile)`, `Behavior.equip(p)`, `Behavior.training(p)`, `Behavior.rolls(p, profile)`.
  - `Behavior.gemValue(p, profile, item): hoursOfIncome` and `Behavior.gems(p, profile)`.
  - `Behavior.reserve(p, profile): number`, `Behavior.upgrades(p, profile)`, `Behavior.gearShop(p, profile)`.
  - `Behavior.shopCtx(p): ctx` and `Behavior.rebirthShop(p)`.
  - `Behavior.tierFor(remainingOnlineSec, nextGapSec, missions): tier?` and `Behavior.crew(p, profile, remainingOnlineSec, nextGapSec)`.
  - `Behavior.frontier(p): {arc, stageId, g, blocked?: "paradise" | "final"}`, `Behavior.fightAllowed(p): boolean` and `Behavior.rebirth(p, profile): boolean`.
- The rules. They copy what the live client lets a player do; Rulings are marked R.

| rule | when | action |
|---|---|---|
| tutorial | until `TutorialComplete` | Strict tutorial order: story fight 1 until won, each retry after `fightGapSec`; then BuyUpgrade (the cheapest level); StartJob "Odd Jobs"; Reroll Fruit; CompleteTutorial once the four flags are set. Nothing else meanwhile (R: a tutorial-following new player) |
| claims | every decision point | ClaimDailyStreak when `now − StreakClaimedTime ≥ 82800` or never claimed; ClaimPlaytimeReward for every reached, unclaimed tier; ClaimDailyTask for every complete, unclaimed task of `getDailyTasks(⌊now/86400⌋)`; claimBattlePassFree, and Premium when owned, for every reached, unclaimed tier; CollectCrewMission when `EndTime ≤ now`; ParadiseRebirth when eligible; StartJob for the best unlocked job when it is not active |
| equip | after any build or inventory change | EquipItem per slot: the owned item with the largest `DMGMult + HPMult` (the stats `_applyEquipmentBonuses` counts), ties by rarity then name; EquipCrew: owned members into free slots in `PrototypeData.Crew` order, where a slot is free only by EquipCrew's own test (slot ≤ `Crew.UnlockedSlots`, or slot 4 with `Crew.HasRobuxFourthSlot`; the gem pass sets neither, defect note 14); EquipSkill: empty slots up to `UnlockedSlots` with usable skills by DamagePercent descending (autoEquipBestSkills' order) |
| training | after level-ups | SwitchTraining: Physical while `PhysicalLevel < 25` (R: Observation and Conqueror unlock at Physical 20 and 25); then the unlocked Haki with the lowest level, ties Armament, Observation, Conqueror |
| rolls | rerolls > 0 and `profile.rolls` | Per roll, keep the best by rarity rank: StoreStash first when Active outranks Stored or Stored is empty; Reroll `Count = 1` (R: single rolls); SwapStash when Stored outranks the new Active. Categories round-robin Fruit, Style, Weapon, Bloodline. Stash slot 1 only |
| gems | an affordable item has value > 0 | Buy the affordable gem item with the largest `gemValue ÷ price`, repeatedly (rule below). `rollsOnly`: reroll packs only, round-robin |
| upgrades | Beli − reserve ≥ the cheapest next level | BuyUpgrade `Count = 1` on the cheapest next level of the unlocked tiers, ties by name, repeated. R: the Upgrades page highlights the cheapest next level, and AutoUpgrade buys the same one. At the 0.5 s cooldown, 300 levels take 150 s of active time, faithful to one click per level |
| reserve | the gate arc is cleared and stuck ≥ `rebirthStuckMin` | 200,000,000 × 2^rebirths (RebirthRules.NeedBeli), else 0 |
| gear shop | after login and each refresh | BuyShopItem for any slot item better than the equipped one in its slot and affordable above the reserve; then equip |
| rebirth shop | after each rebirth and at each decision with credits ≥ 10 | `Model.shopBuy(Model.knobs(), credits, owned, Behavior.shopCtx(p))`; the difference to `owned` is sent as BuyRebirthShopItem actions, by name then level. With `saveForAutoUpgrade` and AutoUpgrade not owned: buy nothing until credits ≥ 400, then BuyRebirthShopItem AutoUpgrade, then the shopBuy rule |
| crew deploy | an idle equipped member | DeployCrewMission at `tierFor(remainingOnline, nextGap)`: a tier fits when its duration ≤ the time. Pick the longest tier that fits the time left online; else the longest that fits the time left online plus the next gap (collected at the next login); else none. Fee must be affordable above the reserve |
| rebirth | eligible (gate arc, Beli and Bounty) and stuck ≥ `rebirthStuckMin` active minutes | Rebirth |
| frontier | | `Story.CurrentArc`/`CurrentStage` (the Fight button). Blocked: a New World arc without ParadiseRebirth (PageStory's gate), or the final arc's boss already cleared |
| fight allowed | | The first attempt at a stage at once. After a loss: once Damage × MaxHP has risen since that loss and 60 s have passed, or after 600 s regardless |

- Stuck means the active seconds since arriving at the frontier stage in this run, with at least one loss there, or a blocked frontier.
- **Lost by the wipe:** after a rebirth, the behaviour drops its memory of missions, runs and stage losses, so it never acts on the old state (agent-context "Also lost").
- **Gem value rule** (controller ruling; R). Each gem item is valued in hours of the player's current income I, then bought by value per gem.
  - I = `P.income24:perHour()`: the Beli per online hour over the player's last 24 online hours (all sources).
  - Reason: one income scale makes passes, Beli and rolls comparable, and the value follows the player's own state.
  - An owned pass is worth 0. That stops the loop: re-buying an owned pass spends nothing and only answers with a MUTED toast (ActionGemShop ~55-57).
  - Passes are valued over one day, the player's planning horizon. That undervalues permanent items and so favours consumables; this bias is stated, not hidden.
  - A roll is valued at the gem shop's own exchange rate: R = 5,000,000 / I hours (100 gems buy 50M Beli, 50 gems buy 5 rolls), and 0 when `profile.rolls` is false.
  - Ties (reroll packs and the Beli pack tie at this rate): reroll packs (round-robin Bloodline, Fruit, Style, Weapon), then Skip Tier, then the Beli pack, then passes by name.

  | item (gems) | value (hours of I) |
  |---|---|
  | Small Beli Pack (100) | 50,000,000 / I |
  | `<Category> Reroll x1` (50) | 5·R |
  | Skip Tier (50) | the next tier's free reward, plus its premium reward when `BattlePassPremium` (the spender): Beli / I + rolls · R. Worth 0 at `BattlePassTier ≥ 30`: the gem Skip Tier has no cap (ActionGemShop ~86-88) and claims stop at MaxTier |
  | Auto Fish (78) | F · 3600 / cooldown · h / I. F is the player's mean Beli per manual cast (`Behavior.fishEV(360, 5).evPerCast` × 2^arcs before the first cast); h is the online hours per day not spent fishing on the last day |
  | 2x Beli (198) | Beli per day from `_BeliMult` sources (job, fights, dungeons, crew, offline, daily) / I: DoubleBeli doubles `_BeliMult` (BuildCalculator ~442), fishing ignores it |
  | VIP (598) / VIP+ (1198) | extra capped offline Beli per day (cap 8 h / 12 h against 4 h) / I |
  | +1 Crew Slot (398) | the player's mean crew Beli per mission × the missions per day the slot adds / I |
  | Fast Bloodline Timer (198) | 2 extra Bloodline rolls per synced online hour (timer 900 s instead of 1,800 s) × online hours per day · R |
  | Extra Stash Slot (100) | 0 (the behaviour uses stash slot 1 only) |

- **Rebirth Shop ctx** (`Behavior.shopCtx(p)`; controller ruling: the paper model's `Model.shopBuy`, with a ctx built field by field like `Model.rebirthContext` (P2.7, model.lua ~1206) but from the player's own state, so model and simulator buy alike). P = Damage·MaxHP after `applyBuildBonuses` on a deep copy of the state.
  - `alpha` (as rebirthContext's 1% probe, upgrade power only):
    - U = 0.5·ln(P ÷ P of a copy with this run's upgrade levels zeroed).
    - U′ = U after spending 1% more of this run's upgrade Beli on a copy by the cheapest-first rule.
    - alpha = (U′ − U) / ln 1.01, and 0 when the run has spent nothing (as the model's alpha = 0 at zero minutes).
  - `rollValue` (as the model's `rollLog`: one more roll in every category, build plus gear):
    - with N_c = rolls made in category c + rerolls held in c, and N̄ = their mean;
    - rollValue = [`Model.buildLog(K, gacha, N + 1)` + `Model.gearLog(K, gacha, N̄ + 1)`] − [`Model.buildLog(K, gacha, N)` + `Model.gearLog(K, gacha, N̄)`].
  - `keptT1Gain` = 0.5·ln(P_B ÷ P_A): the extra kept log-power at the next rebirth, as `Model.rebirthContext` computes it after P2.7's review fix (kept T1 levels do not accumulate across runs, so there is no remainingRebirths factor).
    - P_A is the player's current state at the decision with T1 lines at ⌊0.25·L⌋ of their current levels L. P_B is the same with every T1 line kept whole at L.
    - This uses today's real additive pools.
  - `shares = {job, fish, crew}` = `P.income24:shares()` (job, offline and jobSwitch → job; fishing and autoFish → fish; crew → crew).
    - R: the model takes them from its schedule; the simulator from its own ledger.
  - `remainingRebirths` = max(1, rebirths so far ÷ days so far × days left).
    - R: the model uses max(0, prestige − (rebirths + 1)), but today's game has no prestige cap.
  - **Consequence:** `Model.shopBuy` values AutoUpgrade at 0 (phase 2 ruling), so idler and every other `shopBuy` profile never buy it; KeepT1Upgrades and RerollFortune are reachable. idlerAuto (Profiles) is the test of that ruling.

- [ ] **Step 1: Write the failing tests.** Each is driven through a P4.4 engine player on a crafted state; values are hand-computed from the data:
  - `tutorial_order`: a fresh player, one 10-minute active segment.
    - The first occurrences of InitFight, BuyUpgrade, StartJob, Reroll and CompleteTutorial come in that order.
    - Every lost fight 1 is retried `fightGapSec` after it ends.
    - No GoFishing or other action type comes before CompleteTutorial.
    - Tutorial rewards +150,000 Beli and +5 rerolls each, booked to the tutorial source.
  - `labels_cover_actions`: every type in `Behavior.ACTIONS` has a `Ledger.LABEL_OF` entry.
  - `upgrade_rule_cheapest`: Beli 1e6, fresh upgrades.
    - Every purchase equals the argmin of `⌊BaseCost × GrowthRate^level⌋` over UnlockTier-1 upgrades, ties by name; the test enumerates `PD.Upgrades` itself.
    - Purchases stop at the first unaffordable level; total spend = the sum of the paid costs.
  - `upgrade_reserve_for_rebirth`: gate arc cleared, Bounty met, stuck ≥ 30 min, Beli 3e8 → Beli never drops below 2e8.
  - `stash_keeps_best`: 200 Fruit rolls, `Rng.seed(5)`. After every roll step, rank(Active) equals the best rank rolled so far.
  - `training_rule`:
    - Physical 24 → Physical.
    - Physical 25 with Haki {Armament 3, Observation 1, Conqueror 0}, all unlocked → Conqueror.
    - {2, 2, 2} → Armament.
  - `crew_tier_rule` (durations 3600/10800/28800): tierFor(3600, 39600) = 1; tierFor(600, 39600) = 3; tierFor(600, 3000) = 1; tierFor(600, 2999) = nil; tierFor(12000, 0) = 2.
  - `fish_ev_values` (each value names its denominator):
    - evPerCast(1) = 74,554 (abs 1).
    - Against 2·SYNC: fishEV(360, 5).ratio = 275.22, fishEV(360, 5.5).ratio = 250.20, and the no-streak ratio = 142.24 (abs 0.01).
  - `gem_value_rule`. Every case fixes I, the online hours and the Beli per day from `_BeliMult` sources, and has no crew or offline income:
    - **Case A:** I = 1e6 Beli/h, F = 1e5 per cast, cooldown 5, 8.5 online hours a day (8 AFK, 0.5 active fishing), `_BeliMult` sources 0, BP tier 30, gems 200.
      - Values per gem: Auto Fish 576 h (7.38); Beli pack 50 h (0.5); reroll pack 25 h (0.5); Fast Bloodline 85 h (0.43); Skip Tier 0 (tier 30); 2x Beli, VIP, VIP+, +1 Crew Slot and Extra Stash Slot 0.
      - Expected: the first buy is Auto Fish; the second (122 gems left, Auto Fish now owned and worth 0) is "Bloodline Reroll x1".
    - **Case B:** the same, but 2 online hours a day, all active and all fishing (Auto Fish worth 0), `_BeliMult` sources 720,000 Beli a day (2x Beli 0.72 h, 0.0036 per gem), BP tier 30. Fast Bloodline is 20 h (0.10). Expected: the first buy is "Bloodline Reroll x1" (the tie order).
    - **Termination:** after every affordable item is owned or worth 0, a decision sends no BuyWithGems.
    - `rollsOnly`: reroll packs only. `rolls = false`: never a reroll pack.
  - `rebirth_shop_uses_model`:
    - The credits spent and the levels bought equal `Model.shopBuy(K, credits, owned, Behavior.shopCtx(p))` exactly.
    - On a crafted state just after rebirth 2 (pre-rebirth Combat Manual 20, Iron Will 12): keptT1Gain = 0.5·ln(P_B/P_A), with P_A and P_B computed by the test on its own copies; shares equal `P.income24:shares()`; alpha = 0 with no upgrade spend this run.
  - `save_for_autoupgrade`: idlerAuto with 390 credits buys nothing. At 400 it buys AutoUpgrade only; at its next decision with credits ≥ 10 it follows `shopBuy`.
  - `claims_all_reachable`:
    - Setup: playtime 3 h, every task complete, BP tier 3, streak claimable, a returned crew mission.
    - Expected: one claims pass sends each claim once with no RED toast, and a second pass sends nothing.
  - `claims_across_midnight`: the tasks completed before midnight are not claimable after it (the new day's list); the new list's claims succeed once their progress is met.
  - `rebirth_waits_for_stuck`: eligible and stuck 10 min → no Rebirth; stuck 30 min → Rebirth, with credits +10 and +5 rerolls in the ledger.
  - `rebirth_with_active_mission`:
    - Setup: an active crew mission and an active dungeon run, then Rebirth.
    - Expected: no handler error; `Crew.Missions` empty and `Dungeon.ActiveRun` nil; the next claims pass sends no CollectCrewMission; the ledger checks out.
  - `frontier_retry_rule`:
    - After a loss at t: not allowed at t + 30 even with more power; allowed at t + 60 with more power; not allowed at t + 300 without; allowed at t + 600.
    - A New World arc without Paradise is blocked.
- [ ] **Step 2:** Run the test. Expected: `ERROR:` (the module is missing).
- [ ] **Step 3: Implement.** Add the mutants:
  - `upgrade_most_expensive`. Kills `upgrade_rule_cheapest`.
  - `stash_never_swaps`. Kills `stash_keeps_best`.
  - `tier_fits_strict` (fits means <). Kills `crew_tier_rule`.
  - `chain_bonus_old_streak` (fishEV's bonus uses the streak before the catch). Kills `fish_ev_values`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS.
- [ ] **Step 5:** Commit `"Phase 4: behaviour rules (tutorial, claims, equip, training, keep-best rolls, gem value rule, upgrades, gear, Rebirth Shop by Model.shopBuy, crew, rebirth, frontier retry)"`.

### Task P4.6: Activities, session driver, profiles, `runPlayer`

**Files:**
- Modify: `tools/sim/progression.lua`, `tools/sim/behavior.lua`
- Create: `tools/sim/players/active.lua`, `regular.lua`, `idler.lua`, `idlerRolls.lua`, `idlerAuto.lua`, `casual.lua`, `spender.lua`, `minmaxer.lua`, `tools/tests/progression_smoke.luau`
- Modify: `tools/sim/lune/mutate.luau`, `tools/tests/run-lune.sh` (add `progression_smoke`)

**Interfaces:**
- Consumes:
  - P4.4 and P4.5;
  - `Model.knobs`, `Model.schedule` (P2.4);
  - `Fight.prepare` (P3.1) and `FightModel.features` (P3.2), for the daily efficiency sample;
  - `shared.rbx.misses` and `shared.rbx.expected` (P4.1).
- Produces:
  - **Activities:**
    - `Behavior.fight(p, arc, stageId, repeatFlag): {won, rounds, hpLeftFrac}`:
      1. InitFight, then TakeTurn `storyFirstTurnSec` after InitFight, then every `storyTurnSec` until it ends (cap 200 rounds, then FleeCombat).
      2. A rate-limited turn is resent `resendSec` later and not counted as a round.
      3. Then `fightGapSec`.

      It updates `trace.fights`, `stages`, `firsts`, `good`, `sessions` and `arcs`.
    - `Behavior.dungeonRun(p, untilT): floors`:
      1. InitDungeon on the newest unlocked dungeon, then ToggleAutoFight.
      2. Floors: InitDungeonFight, then DungeonTakeTurn `dungeonFirstTurnSec` after InitDungeonFight, then every `dungeonTurnSec` with the client's pick (the highest-DamagePercent ready skill from the session, else `"__skip__"` after `skipTurnSec`); `dungeonFloorGapSec` between floors.
      3. A loss sends nothing more, which leaves the post-loss sync suppression in place. The run otherwise ends with RetreatDungeon after the floor that ends past `untilT` or `dungeonMaxMin`.
    - `Behavior.fishBlock(p, untilT)`: GoFishing every `Fishing._Cooldown + castReactionSec` for `fishBlockSec`; a rate-limited cast is resent `resendSec` later. It updates `trace.fishing`, including `arc0` while no boss is cleared. With `Gamepasses.AutoFish` it waits instead (auto-fish shares the cooldown).
    - `Behavior.activeLoop(p, profile, activeEnd, nextGapSec)`. Each decision runs:
      1. the tutorial, or else claims → equip → training → spender purchases → gems → rolls → rebirth shop → rebirth → upgrades → gear shop → crew;
      2. one activity, the first that applies:
         - a frontier fight if allowed (repeatFarm farms with `Repeat = true` first);
         - a dungeon run if a dungeon is unlocked and either the session quota is left or a DungeonFloors task is open (dungeonFirst: whenever a dungeon is unlocked);
         - a replay of the highest cleared stage (`Repeat = true`) if a StoryFights task is open and the frontier is not allowed;
         - when the frontier is blocked by a Bounty gate (Paradise's 50M or the rebirth Bounty): a dungeon run, else a replay of the highest cleared boss;
         - else a fishing block.

      No activity starts within `noNewActivitySec` of `activeEnd`. At `activeEnd` it runs claims, spending and crew deploy for the coming AFK and gap time (R: the player sets up before going idle).
  - **Profiles and sessions:**
    - `Progression.profile(key): Profile` and `Progression.PROFILE_KEYS`: the 12 keys of the seed table, from a literal require table. `profile` also merges a strategy's overrides.
    - `Progression.sessions(K, profile, day, dayOffsetSec): {{login, activeEnd, logout}}`, in seconds since T0, from `Model.schedule(K, profile.typeName)`:
      - login_j = (day − 1)·86400 + dayOffsetSec + (j − 1)·(sessionH + gapH)·3600;
      - activeEnd = login + (activeH/gaps)·3600;
      - logout = login + sessionH·3600.
  - **`Progression.missErrors(before, after, expected): {strings}`**: one `"unexpected shim miss: <key>"` per miss count that grew and is not in `expected`.
  - **`Progression.runPlayer(env, profileKey, index, opts?): Trace`.** It seeds from the seed table and snapshots `shared.rbx.misses`. When `shared.rbx` is nil (Studio), it skips the snapshot and `missErrors`. Then for each day and session:
    1. login at the session start;
    2. `segment = "active"`, `activeLoop`;
    3. `segment = "afk"`, `advanceTo(logout)`;
    4. logout at max(logout, p.t), with any overrun added to `counts.overrunSec`;
    5. at the day's first logout: the `days[d]` snapshot (with `eff` from the efficiency sample) and the `logouts` hooks.

    Each active segment adds a `segments` entry: Beli held and `P.income24:perHour()` at its start, and Damage and MaxHP at its first frontier fight. At the end it appends `missErrors` to `trace.errors`. It fails, by raising, when `trace.errors` is non-empty, when `ledger:check` fails, or when the online seconds ≠ the scheduled seconds − rejoin gaps + overrun. Finally it runs `Stubs.reset()`.
  - **Efficiency sample** (once a day, §7 efficiency spread; skipped when the frontier is the special stage 58):
    - For each next upgrade level and each better gear-shop item, on a deep copy with the purchase applied: Δx = `FightModel.features(Fight.prepare(copy, gFrontier)).x − x`.
    - efficiency = Δx ÷ (price ÷ the day's Beli per online second).
    - `eff = {best, worst (over Δx > 0), n}`.
  - **Logout hooks:** `hooks24` / `hooks4` count the reasons due within 24 h / 4 h:
    - a crew mission ending;
    - the offline cap full (cap ≤ the window);
    - the streak claimable;
    - the next UTC midnight (new challenges);
    - BP XP ≥ 80% of 12,000 with tier < 30.

    A free Bloodline roll is never due offline: its timer only runs during syncs.

- [ ] **Step 1: Write the failing tests:**
  - `profiles_valid`: every profile key resolves. Each has typeName in `Model.knobs().types`, horizonDays, dungeonRunsPerSession, rebirthStuckMin, rolls and gemPolicy. The spender has its purchases list; the minmaxer has its 5 strategies; idlerRolls has `gemPolicy = "rollsOnly"`; idlerAuto has `saveForAutoUpgrade = true`.
  - `sessions_from_model_schedule`, with dayOffset 0:
    - regular day 2: logins at 86,400 and 86,400 + 43,200; activeEnd = login + 3,600; logout = login + 3,600.
    - idler day 1: one session from 0 to 30,600, activeEnd at 1,800.
    - casual: logout = login + 1,200.
  - `smoke_two_days_each_profile`: active, regular, idler, idlerRolls, idlerAuto, casual, spender and minmaxer:fishOnly, index 1, 2 days.
    - No handler errors; the ledger checks out.
    - `firsts.tutorialDone` on day 1; at least one fight; the online seconds equal the schedule − rejoin gaps + overrun.
    - Every required Trace key is present.
    - idlerRolls has no `Gamepasses.AutoFish` after day 1.
  - `trace_deterministic`: runPlayer(regular, 1) twice gives byte-identical JSON; index 2 differs.
  - `trace_independent_of_order`: in one env, regular 2 run after regular 1 gives the same trace as regular 2 alone in a fresh env. This is the common-random-numbers property, entry item 5; module state does not leak between players.
  - `rate_limited_turn_resent`: a sync tick placed 0.1 s before a turn makes that turn rate-limited; it is resent 0.15 s later; the trace's rounds equal the session's `Round`.
  - `unexpected_shim_miss`: `missErrors({}, {["rbx shim: missing X.Y"] = 1}, {})` returns one error naming it; the same key in `expected` returns none.
  - `misses_skipped_without_rbx`: with `shared.rbx` set to nil for the call (restored after), a 1-day `runPlayer(casual, 1)` completes without error.
  - `spender_package_applied`: after day 1, `DoubleBeli`, `AutoFish`, `VIP` and `FirstPurchaseBonus` are true, and the robux ledger source shows +5 rolls per category on day 2.
  - `minmaxer_strategies_distinct` (1 day each):
    - neverRoll has 0 rolls; fishOnly has 0 dungeon seconds; instantRebirth has rebirthStuckMin 0 in its stamp.
    - repeatFarm has ledger income under `fight:repeatFlag` when it reached a winnable uncleared stage (asserted only if one occurred, printed either way).
- [ ] **Step 2:** Run the test. Expected: FAIL.
- [ ] **Step 3: Implement.** Add the mutants:
  - `session_ignores_gap` (sessions are back to back). Kills `sessions_from_model_schedule`.
  - `minmaxer_overrides_dropped` (file `progression.lua`: `Progression.profile` no longer merges strategy overrides; a mutant in `players/minmaxer.lua` would never be loaded by the test). Kills `minmaxer_strategies_distinct`.
  - `misses_ignored` (`missErrors` returns `{}`). Kills `unexpected_shim_miss`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS. Print the measured seconds per simulated player-day for each smoke profile in the PASS line.
- [ ] **Step 5:** Commit `"Phase 4: activities, model-driven sessions, eight player profiles, runPlayer traces"` (explicit pathspecs, including `tools/sim/players/`).

### Task P4.7: Metrics

**Files:**
- Create: `tools/sim/metrics.lua`, `tools/tests/metrics_math.luau`
- Modify: `tools/sim/lune/mutate.luau`, `tools/tests/run-lune.sh` (add `metrics_math`)

**Interfaces:**
- Consumes: Traces (Shared definitions), `Model.schedule`, `Model.stages`, `Fight.role`.
- Produces pure functions over a list of traces grouped by `key`.
  - Times are in days (`t/86400`) unless stated.
  - Quantiles are nearest-rank, `sorted[⌈q·n⌉]`, with unreached milestones as +∞ ("not reached" when the quantile is +∞, plus `reached` = share).
  - Callers sort traces by (key, index) first.
- **The functions:**
  - `Metrics.quantiles(values, qs, censored): {[q] = v, reached}`.
  - `Metrics.milestones(traces)`: arc 3, first rebirth, arc 13, prestige 5 + Paradise (fifth rebirth and Paradise both done), final. Each has p10/p50/p90/reached, in days and online hours.
  - `Metrics.walls(traces, K)`:
    - Per key and band: the longest stuck time per player, in online hours (clear.on − arrive.on), over non-replay, non-special stages; then p50/p90 across players against the band maximum.
    - The ten stages with the largest p50 stuck time, with attempts and losses.
  - `Metrics.replayRatio(traces)` (§7): per rebirth, the online time to regain the previous run's best stage ÷ the previous run's online time to reach it. p50/p90 per key, and the first arc where the regular's p50 ratio ≤ 0.25.
  - `Metrics.income(traces)`: per key, period and source, the share of Beli income (positive rows), with Bounty, gems and rerolls alike. Plus active-segment Beli per active second over AFK Beli per AFK second (§3 "active 1.5-2x idle").
  - `Metrics.sideSources(traces)`: Beli per second of each activity's own time (fishing, dungeon, fights) over job Beli per online second, per arc band (§7 "no side source pays more than the job").
  - `Metrics.offline(traces)`: offline Beli per capped offline second over the job's Beli per online second at that login, per arc (§7 "offline exactly 25%"), plus the share of capped logins.
  - `Metrics.rolls(traces)`: received exact-tier rolls per category per day, by rarity, per key; Legendary per day (all categories); Mythical every N days per category; Secret count.
  - `Metrics.luck(traces)`: per key and day, the share of player-categories at Pity ≥ 200 (×3) and the share of players with all four at ×3; the median day of `firsts.allLuckX3`; and `neverDrops` = no player-category ever falls from ×3.
  - `Metrics.rhythm(traces)`: gaps between consecutive good moments inside one active segment, in active minutes. Per player median and p90, then the median across players; also the same while arc ≤ 3.
  - `Metrics.sessionGain(traces)` (§7): the share of casual sessions with ≥ 1 gain.
  - `Metrics.hooks(traces)`: the share of logouts with hooks24 ≥ 2, and the share with hooks4 ≥ 1.
  - `Metrics.announcements(traces, sizes = {8, 16, 30}, seed = 77)`: Mythical and Secret results per player-day, pooled over the four free types equally. Servers of size S are drawn from 1,000 bootstrap draws (`Random.new(seed)`); p10/p50/p90 announcements per server-day.
  - `Metrics.efficiency(traces)`: p50/p90 of best/worst per key.
  - `Metrics.beliHeld(traces)`: the share of player-days with held Beli ≥ that day's income while `maxedAll`; the p90 of held Beli in days of income.
  - `Metrics.numberRange(traces)` (§7): the maxima of Beli, Bounty and price across all traces against 1e15, and the first day any trace passes 2^53.
  - `Metrics.firstMinutes(traces)`: fight-1 loss share, rounds and HP left; online minutes to firstWin, firstUpgrade, firstRoll, firstSkill and firstBoss; the share with firstRoll Rare+.
  - `Metrics.fishing(traces)`: the median arc-0 realized ratio (players with ≥ 12 arc-0 casts); catch shares by name; casts worth ≥ 10× a Small Fish (Big Fish, Golden Fish, Treasure Chest) per 15 min of active fishing.
  - `Metrics.fightLength(traces)`: median rounds of wins per arc and `Fight.role` (normal, boss, mechanic).
  - `Metrics.compare(base, other)`: per-milestone p50 ratios. Used for the spender speed-up, the minmaxer strategies against regular (flagging any strategy above 1.5×, §7 dominant strategies), idlerRolls against idler and idlerAuto against idler.
  - `Metrics.autoUpgrade(idlerTraces, idlerAutoTraces)` (the test of phase 2's AutoUpgrade = 0 ruling):
    - the share of idlerAuto players owning AutoUpgrade by day 42, and the p10/p50/p90 day they bought it;
    - `compare(idler, idlerAuto)` milestone p50s;
    - per key, the p50 of 0.5·ln(Damage·MaxHP) at the first frontier fight of each active segment, by day;
    - the rebirth delay after the purchase: the next rebirth's interval over the owner's mean interval before it;
    - the lag (Beli held at each active segment's start, in hours of `incomePerH`), before and after the purchase. It is descriptive only, because it restates the mechanism (spent every second after, held until the first decision before).
    - When fewer than 10% of idlerAuto players own AutoUpgrade, the section is the single line "phase 2's AutoUpgrade = 0 ruling is untested by the baseline" and no comparison.
  - `Metrics.batchCheck(tracesA, tracesB, tol = 0.05)`: for each milestone that ≥ 10% of both batches reach, |p10_A − p10_B| / p10_B. Returns `{ok, worst = {key, rel}, skipped = {keys}}`.
  - `Metrics.all(traces, K): Report`: all of the above, plus `findings` (every ledger finding with its key, index and record).
- [ ] **Step 1: Write the failing tests** (synthetic traces):
  - `quantiles_censored`: {1, 2, 3, 4} plus 1 unreached gives p50 = 3, p90 = +∞ ("not reached") and reached = 0.8.
  - `walls_band_max`: stages g 5 (band 1) stuck 0.05 h, g 20 (band 2) stuck 0.8 h, and a replay of g 20 stuck 3 h. Expected: band maxima {1 = 0.05, 2 = 0.8}; the replay is excluded; the special g 58 is excluded.
  - `income_shares`: rows {job 600, fishing 300, crew 100} in one period give shares 0.6, 0.3 and 0.1 (abs 1e-12); a negative row (upgrade −50) is ignored.
  - `rhythm_gaps`: moments at active seconds {0, 60, 180, 600} in one segment and {0, 30} in the next. Expected: gaps {60, 120, 420, 30}; the cross-segment gap is excluded; median 60 (nearest rank, ⌈0.5·4⌉ = 2) and p90 420.
  - `luck_share`: day 14 pity {250, 199, 0, 300} and {200, 200, 200, 200} give a share at ×3 of 6/8 = 0.75 and all-four of 0.5. A synthetic drop from 3 to 2.5 sets `neverDrops = false`.
  - `replay_ratio_value`: run 0 reaches g 30 at 20 online hours; after the rebirth, g 30 is regained at 4 online hours. Expected: ratio 0.2.
  - `announcements_deterministic`: the same seed gives the same quantiles, and the mean equals S × the pooled rate (rel 2% over 1,000 draws).
  - `batch_check_rule`: p10 10 vs 10.4 passes (0.04 ≤ 0.05); 10 vs 10.6 fails; a milestone reached by 5% is in `skipped`.
  - `compare_dominant`: a strategy whose arc-13 p50 is 1.6× faster is flagged; 1.4× is not.
  - `autoupgrade_untested_line`: 9 of 100 synthetic idlerAuto traces with `firsts.autoUpgrade` give exactly the untested line; 10 of 100 give the full section with share 0.10.
- [ ] **Step 2:** Run the test. Expected: `ERROR:`.
- [ ] **Step 3: Implement.** Add the mutants:
  - `quantile_floor_rank` (⌊q·n⌋). Kills `quantiles_censored`.
  - `rhythm_crosses_segments`. Kills `rhythm_gaps`.
  - `walls_keep_replays`. Kills `walls_band_max`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS.
- [ ] **Step 5:** Commit `"Phase 4: metrics: milestones, walls, replay ratio, income by source, rolls, luck, rhythm, hooks, announcements, efficiency, number range"`.

### Task P4.8: Baseline checks: acceptance harnesses, predictions, model agreement

**Files:**
- Create: `tools/sim/baseline.lua`, `tools/tests/baseline_math.luau`
- Modify: `tools/sim/lune/mutate.luau`, `tools/tests/run-lune.sh` (add `baseline_math`)

**Interfaces:**
- Consumes: `Model.tierChain` (P2.3), `Model.offlinePay`, `Model.schedule` (P2.4), `Pools.RarityRates`, `Pools.LuckLevels`, the engine (P4.4), `Behavior.fishEV` (P4.5), and traces and metrics (P4.6, P4.7).
- Produces:
  - `Baseline.TODAY = {hardPity = {Legendary = 50, Mythical = 200, Secret = 500}, xpPerTier = 12000, maxTier = 30, autoJobBPXP = 75, oddJobs = {reward = 1000, duration = 10}}`. Each value cites its code line; the test re-reads the data where it can.
  - `Baseline.vetRates(): {[rarity] = p}`: `rollWithLuck`'s adjustment at luck ×3 (Rare, Epic and Legendary ×3; Uncommon ×2; Mythical ×1.5; Secret fixed; Common = max(1, 100 − rest); renormalised).
  - `Baseline.fishChain = Behavior.fishEV` (P4.5), reused so the chain exists once. `Baseline.fishTableRatio(): number` is the no-streak table EV per 5 s cast against a 10 s Odd Jobs cycle.
  - `Baseline.predictions(K): Pred`, written before every run:
    - `fight1LossShare = 0.788`: phase 1's anchor, 212 of 1,000 wins with seed 1, identical in Lune and Studio.
    - `fishTableRatio = 142.01`: table EV 71,003.7 per cast every 5 s against a 10 s job.
    - `fishRealized = fishChain(360, 5.5).ratio = 250.20`, also reported at castSec 5.0 (275.22) and 6.0.
    - `bpAfkOnlineHours = 13.36` (48,080 s online; 13.48 h of wall time).
    - `vet = {L = 0.039700, M = 0.006617, S = 0.000882}` and the veteran chains `Model.tierChain(K, p, H, q, false)` for Legendary+, Mythical+ and Secret.
    - Per type: `onlineH`; offline job-hours per gap = min(`Model.offlinePay(K, gapH, cap)`, 10 / `_BeliMult`) (the code's `Reward × 3600` Beli cap is 10 job-hours ÷ the multiplier), with cap "vip" for the spender; streak rolls per category per day = 4.
  - **Harnesses:**
    - `Baseline.fightOne(env, n, seedBase): {n, losses, lossShare, roundsMean, hpLeftMean}`: fresh player, login, tutorial step 1's first fight only.
    - `Baseline.bpAfk(env): {onlineHours, wallHours}`: one fresh registered player, StartJob Odd Jobs, AFK until tier 30. It is deterministic, so n = 1.
    - `Baseline.fishEarly(env, seeds, reactionSec): {ratios = {…}, median}`: fresh player, StartJob, 360 casts at cooldown + reactionSec, with no other action. The ratio is the ledger's fishing Beli/s over job Beli/s in the same window, so it includes the syncs dropped by cast collisions. It is run at reactionSec 0, 0.5 and 1.0.
  - `Baseline.acceptance(pred, measured): {Row}`, with `Row = {id, criterion, predicted, measured, band, status, flag?}`. The bands are fixed here:

    | id | criterion (main plan) | measured | band | status |
    |---|---|---|---|---|
    | `fight1_loss_share` | about 3 in 4 new players lose fight 1 | fightOne, n = 2,000 | [0.70, 0.85] | PASS/FAIL |
    | `fishing_vs_jobs_early` | fishing pays about 140× jobs early | fishEarly median at 0.5 s, 20 seeds (0 s and 1.0 s reported beside it) | [93, 210] | PASS/FAIL |
    | `fishing_table_ratio` | (companion) | the table EV ratio | [93, 210] | BY-CONSTRUCTION |
    | `luck_x3_veterans` | luck stuck at ×3 for veterans | `neverDrops`, plus the median day all four categories reach ×3, per key | neverDrops = true | BY-CONSTRUCTION (Pity is never decremented, ActionReroll ~178, and survives rebirth, ActionRebirth ~69/151) |
    | `bp_afk_online_hours` | Battle Pass finishable in about 13 h of AFK | bpAfk online hours | [11.7, 14.3] | PASS/FAIL |
    | `model_agreement` | agrees with the paper model where it applies | every modelRows row not INFO | all PASS | PASS/FAIL |

    - A PASS/FAIL row outside its band is FAIL, and its `flag` gives the true number and the reason the code gives.
    - Prediction: `fishing_vs_jobs_early` FAILs at about 250×. Flag wording: "the known fact understates fishing by about 1.8×: it is the catch-table EV (142×) without the streak bonus".
  - `Baseline.modelRows(K, traces, pred): {Row}`. These are the places where the paper model applies to today's code:
    - `model_online_hours.<type>` (BY-CONSTRUCTION): measured online h/day + rejoin gaps − overrun = `schedule.onlineH` (abs 1e-6).
    - `model_offline_job_hours.<type>` (EXACT): per login after a gap ≥ 60 s, offline Beli ÷ (Reward/Duration × `_BeliMult` × 3600) = min(`Model.offlinePay`, 10 / `_BeliMult`) (abs 1e-3 job-hours, from flooring).
      - The row also counts the capped logins.
      - Today's offline pay ignores the 1.42^arcs job scaling, so this matches the model while `Metrics.offline` shows 0.25/1.42^arcs against the online job (§10).
    - `model_streak_rolls.<type>` (EXACT): streak rerolls per category per day over complete 7-day cycles = 4.
    - `model_gacha_veteran.<tier>` (STATISTICAL): over every roll made at Pity ≥ 200, the this-tier-or-better waits.
      - Each player-category's first wait (left-censored: its hard-pity counter was mid-streak when ×3 began) and last, unfinished wait are dropped.
      - The mean must be within 3·SE + 1% of the chain mean; the 1% covers the fold (under 0.5%, phase 2) and today's pity downgrade (defect note 1, about 0.6% for Mythical+).
      - The chain's p50 must lie in the distribution-free 95% interval of the sample median: order statistics ⌊n/2 − 0.98√n⌋ and ⌈n/2 + 1 + 0.98√n⌉.
    - INFO rows (the model does not apply; target vs today): §5 income-hours, roll supply per source, crew pay.
- [ ] **Step 1: Write the failing tests:**
  - `vet_rates_values`: L = 4.5/113.35, M = 0.75/113.35, S = 0.1/113.35 (rel 1e-12); they sum to 1. At luck ×1 the rates equal `Pools.RarityRates`/100.
  - `fish_table_ratio`: `fishTableRatio()` = 142.01 against a 10 s job (abs 0.01), and `Baseline.fishChain` is the same function as `Behavior.fishEV`.
  - `predictions_complete`: every field above is present and finite; `bpAfkOnlineHours` = 13.36 (abs 0.01).
  - `fight_one_small`: n = 200 (seeds 30,000,001..200) gives a loss share in [0.70, 0.88]; the same seeds twice give identical counts.
  - `fish_early_one_seed`: one seed at 0.5 s gives a ratio in [150, 350], and the ledger has no fight or crew income in the window.
  - `acceptance_band_fixed`: measured 250 for `fishing_vs_jobs_early` is FAIL with a flag containing "250" and "1.8", and the band is unchanged in the row.
  - `model_rows_offline_exact`:
    - A synthetic trace with gap 11 h, Reward 1000 and `_BeliMult` 1: offline Beli 360,000 is PASS (1.0 job-hour = `Model.offlinePay(K, 11)`); 300,000 is FAIL.
    - With `_BeliMult` 20: the cap (0.5 job-hours) is expected, offline Beli 3,600,000 is PASS, and the capped-login count is 1.
- [ ] **Step 2:** Run the test. Expected: `ERROR:`.
- [ ] **Step 3: Implement.** Add the mutants:
  - `vet_mythical_full_luck` (Mythical ×3). Kills `vet_rates_values`.
  - `table_ratio_uses_2sync` (the 10 s job denominator becomes 2·SYNC). Kills `fish_table_ratio`.
  - `offline_ignores_cap`. Kills `model_rows_offline_exact`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS.
- [ ] **Step 5:** Commit `"Phase 4: baseline checks: acceptance harnesses, analytic predictions, paper-model agreement rows"`.

### Task P4.9: The runner: shards, resume, predictions first, stamped CSV and JSON

**Files:**
- Create: `tools/sim/progression_run.luau`, `tools/tests/progression_out.luau`
- Modify: `tools/tests/run-lune.sh` (add `progression_out`), `tools/sim/lune/mutate.luau`, `.gitignore` (add `tools/sim/out/*/traces*.jsonl` and `tools/sim/out/sim-test*/`)

**Interfaces:**
- Consumes: `Progression.runPlayer`, `Metrics.all`, `Baseline` (P4.8), `Stamp.make` (P3.7), `FightModel.sourceHash` (P3.4).
- Produces `lune run tools/sim/lune/run.luau tools/sim/progression_run.luau --out <name> [--keys a,b] [--n 200] [--shard i/S] [--assemble] [--smoke]`:
  - **Worklist.**
    - It is index-major: for index = 1..n, for each key in `PROFILE_KEYS` order. The 5 minmaxer keys take only index ≤ n/2.
    - Shard i of S takes the positions p with (p − 1) % S = i − 1.
    - Resume scans every shard file of `<name>`, so raising n only adds pairs and never reassigns finished ones.
  - **Predictions first.**
    - Before simulating anything, it writes `tools/sim/out/<name>/predictions.json` = `{stamp, predictions = Baseline.predictions(K)}` when the file is missing.
    - An existing file is kept. Its `stamp.settings`, minus n, must equal this run's, or the run stops with "predictions stamp differs".
  - **Per shard file** `tools/sim/out/<name>/traces.shard<i>.jsonl`.
    - The first line is the stamp: `{commit, srcTreeHash, toolsHash}`. `srcTreeHash` and `toolsHash` are `FightModel.sourceHash` over every file under `src/` and under `tools/sim/` (excluding `out/`), sorted by path.
    - Then one JSON line `{key, index, startedUtc, trace}` per player. A truncated last line is dropped and that player re-run. Seeds depend only on (key, index).
  - **Stamp:** `Stamp.make(settings)`. The settings hold the cadence constants, profiles, seeds, n, horizons, the Model knobs used for schedules, `srcTreeHash` and `toolsHash`. `knobsHash` = `FightModel.sourceHash({canonical JSON of stamp.settings without n})`.
  - **`--assemble`:**
    1. Refuse shard files whose `srcTreeHash` or `toolsHash` differ. A different `commit` alone (a docs-only commit between doublings) is allowed and listed; P4.11 Step 7 checks the commit.
    2. Merge the shards, check each (key, index) appears exactly once, and sort the traces by key and index.
    3. Run the P4.8 harnesses.
    4. `Metrics.all`, plus `batchCheck` with A = the first half of the indices per key and B = the rest.
    5. Write `tools/sim/out/baseline-<name>.json` = `{stamp, predictions, n, batchCheck, report, acceptance, modelRows}`.
    6. Write the CSVs `tools/sim/out/baseline-<name>-{milestones,walls,income,rolls,daily}.csv`. Each starts with a line `# stamp: commit=<40 hex> dirty=<bool> run=<name> knobsHash=<8 hex> dateUtc=<ISO Z>`.
  - **`--smoke`:** keys regular and idler, n 2, horizon 2 days.
  - It prints a digest of at most 12 lines, including the seconds per player-day per key.
- [ ] **Step 1: Write the failing test** `tools/tests/progression_out.luau`.
  - **Convention** (P3.7's): the test runs the runner as a child, `process.exec(LUNE, {"run", "tools/sim/lune/run.luau", runner, ...})`, with the repo root as the working directory and every output path relative to it. LUNE comes from the environment or the default path.
  - An optional argument is the runner's path relative to `tools/tests/`, with ".lua" appended (for mutants). The default is `tools/sim/progression_run.luau`.
  - The runs use `--smoke --out sim-test…` variants. Tests:
    - `out_sections`: the baseline JSON has stamp, predictions, n, batchCheck, report (each Metrics section), acceptance and modelRows.
    - `out_stamp`: commit is 40 hex; dirty is a boolean; dateUtc is ISO-8601 Z; settings hold the seed table and n; `srcTreeHash` and `toolsHash` are 8 hex.
    - `out_predictions_first`: predictions.json's dateUtc ≤ every trace's `startedUtc`; a second run keeps it byte-identical; a run with `--n 3` keeps it; a run with a different knob stops with "predictions stamp differs".
    - `out_shards_assemble_equal`: `--shard 1/2` and `2/2` then `--assemble` give the same traces (byte-identical JSON per pair) as one unsharded run.
    - `out_mixed_stamps_refused`: a shard file with an edited `toolsHash` makes `--assemble` stop naming it; one with only an edited `commit` assembles and is listed.
    - `out_resume_skips_done`: re-running a finished shard simulates 0 players; raising n from 2 to 3 simulates exactly the new pairs.
    - `out_resume_truncated_line`: a shard file cut mid-line re-runs exactly that player, and the result equals the uncut run.
    - `out_csv_stamped`: every CSV's first line matches the stamp pattern.
    - `out_numbers_finite`: no NaN or infinity in the JSON ("not reached" is written as the string `"inf"`).
    - The test deletes `tools/sim/out/sim-test*` at the end.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3: Implement.** Add the mutants (file `progression_run.luau`, test `progression_out.luau`):
  - `assemble_drops_last_shard`. Kills `out_shards_assemble_equal`.
  - `resume_keeps_truncated`. Kills `out_resume_truncated_line`.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS.
- [ ] **Step 5:** Commit `"Phase 4: simulator runner: shards, resume, predictions recorded first, stamped CSV and JSON"`.

### Task P4.10: Studio parity spot-check (small)

**Files:**
- Create: `tools/sim/lune/phase4_parity.lua` (plain Luau; runs in Lune and Studio), `tools/tests/golden/phase4_parity.txt`
- Modify: `tools/sim/lune/random_probe.lua` and `tools/sim/lune/random_probe_studio.txt` (entry item 7: append seeds 2^52, 2^53 − 1 and −2^40 at the end of SEEDS), `tools/tests/run-lune.sh` (add `phase4_parity`: `run tools/sim/lune/run.luau tools/sim/lune/phase4_parity.lua check`)

**Interfaces:**
- Consumes: `Replay`, `Progression` and `Baseline` through literal relative requires; Studio's bundler inlines them.
- Env: `{saveRoundTrip = false, registerPlayers = false, marketplace = false, quietWarn = false}`. The script never calls a DataStore or a web API, and never yields: no `task.wait`, no `WaitForChild` on missing children, no MarketplaceService.
- The whole script runs inside `xpcall`. `Stubs.restore()` runs in every case, and the last line asserts `not Clock.isVirtual()`.
- Produces exactly these lines. In `check` mode (Lune only), it adds PASS/FAIL per line against the golden file and the named-failure footer:
  0. `safety: ok`: every UserId the script will use is negative, and `Players:GetPlayerByUserId(id)` is nil for each. Otherwise the script stops before touching anything.
  1. `replay: <hash>`: the extended golden replay (P4.2). This confirms its pin.
  2. `player: <hash>`: `Replay.hash(Replay.canonical(trace))` of `runPlayer(regular, 1)` for 1 day.
  3. `fight1: <losses>/200`: `Baseline.fightOne` with seeds 30,000,001..200.
  4. `clock: real`.

- [ ] **Step 1:** Write the script. Run it in Lune and write its output to the golden file. Line 1 must equal the P4.2 pin.
- [ ] **Step 2:** Append the three probe seeds to `random_probe.lua`.
- [ ] **Step 3: Studio**, with the fewest possible steps, only when no other Studio run or playtest is in flight:
  1. Start a playtest.
  2. From the phase-4 worktree (Studio's `src` comes from the main checkout through Rojo; phase 4 changes no `src` file, so they are identical), run `bash tools/run.sh execute_luau sim/lune/phase4_parity.lua Server` and save the output to `tools/sim/out/phase4-parity-studio.txt`.
  3. Run `bash tools/run.sh execute_luau sim/lune/random_probe.lua Server` and append its three new lines to `random_probe_studio.txt`.
  4. Stop the playtest.

  Expected: lines 0-4 are byte-identical to the golden file.
  - On any difference: stop and report. The suspect is a shim; re-run `parity.luau`. Never re-pin to match Studio unless Lune is shown wrong.
- [ ] **Step 4:** Run `bash tools/tests/run-lune.sh`. Expected: all PASS, including `parity` (`random_matches_studio` over 17 seeds with only the 2^53 seed refused) and `phase4_parity`.
- [ ] **Step 5:** Commit `git add tools/sim/lune/phase4_parity.lua tools/tests/golden/phase4_parity.txt tools/sim/lune/random_probe.lua tools/sim/lune/random_probe_studio.txt tools/tests/run-lune.sh tools/sim/out/phase4-parity-studio.txt && git commit -m "Phase 4: Studio parity of the extended replay, one simulated player-day and fight 1; three more Random probe seeds"`.

### Task P4.11: The baseline run, checkpoint-3 data and summary

**Files:**
- Create (outputs, committed): `tools/sim/out/baseline-checkpoint3.json`, `tools/sim/out/baseline-checkpoint3-{milestones,walls,income,rolls,daily}.csv`, `tools/sim/out/checkpoint3/predictions.json`, `tools/sim/out/checkpoint3-summary.md`. Traces stay git-ignored.
- Modify: `docs/STATUS.md` (one line in item 11)

**Interfaces:**
- Consumes: everything above. Produces the checkpoint-3 inputs. The controller builds the owner's page (Artifact, with charts) from the JSON and writes the chat summary from `checkpoint3-summary.md`. This task publishes nothing.

- [ ] **Step 1:** Check the preconditions:
  - P2.12 has committed, and `economy-overhaul` has been merged into `economy-phase4`, so the run uses phase 2's final `model.lua`;
  - no P3.9 run is using the cores;
  - `git status` is clean, and `bash tools/tests/run-lune.sh` is all PASS.
- [ ] **Step 2: Pilot.** Run `--out pilot --n 3` on one core. Read the seconds per player-day per key from the digest and recompute the size table.
  - If the n = 200 run would exceed 12 h CPU, stop and report the numbers to the controller.
  - Delete `tools/sim/out/pilot/`.
- [ ] **Step 3: Run** (about 1.55 h on 3 cores at the estimated cost, up to 2.3 h with the AutoUpgrade uplift):

  ```bash
  for i in 1 2 3; do lune run tools/sim/lune/run.luau tools/sim/progression_run.luau --out checkpoint3 --n 200 --shard $i/3 & done; wait
  lune run tools/sim/lune/run.luau tools/sim/progression_run.luau --out checkpoint3 --n 200 --assemble
  ```

- [ ] **Step 4: Batch size (§11).**
  - If `batchCheck.ok` is false, compute the next doubling's wall time from the measured seconds per player-day.
  - Stop and report if that doubling exceeds 4 h on 3 shards, or if the cumulative wall time of this task (pilot, every run and every assemble) would pass 7 h, the night budget.
  - Otherwise re-run Step 3 with `--n 400`; resume keeps the finished pairs, and A/B become the halves per key. Then `--n 800` if needed.
  - Stop at 800 and report the worst key and its relative p10 shift in the summary.
- [ ] **Step 5: Sanity checks** (stop and investigate on any miss):
  - zero handler errors and zero unexpected shim misses over all traces;
  - every ledger checks out (findings are reported, not stops);
  - `model_online_hours` and `model_offline_job_hours` PASS;
  - the fight-1 loss share is within 3·sqrt(SE_run² + SE_anchor²) of 0.788, with anchor n = 1,000;
  - `bp_afk_online_hours` is within 1.5% of 13.36.
  - **Metamorphic** (main plan's Testing upgrades, phase 4): more play or more resources is never slower, compared in days. Active's p50 must be ≤ regular's for every milestone both reach, and spender's p50 ≤ regular's. A violation is reported as a finding in the summary, not fixed.
- [ ] **Step 6: Write** `tools/sim/out/checkpoint3-summary.md`: plain language, at most about one page, numbers copied from the JSON.
  - (a) **The acceptance rows**, each with prediction, measured value, band and status; every FAIL with its flag. Expected: fishing about 250× against a 140× criterion ("the known fact understates fishing by about 1.8×"). fishEarly at 0 s and 1.0 s reaction is reported beside it.
  - (b) **Where players hit walls:** per key, the three longest band walls (p50, p90, stage names) against the band maximum.
  - (c) **Where income came from:** per key and period, the top sources by share, with the side-source and offline ratios (including the share of capped logins).
  - (d) **Milestones per key** against §7 (p10/p50/p90, share reached); the replay ratio; casual session gain; the spender speed-up and the package's product count; the minmaxer table with any strategy above 1.5×; idler against idlerRolls (the AFK auto-fish lever); the `Metrics.autoUpgrade` section (idler against idlerAuto), or its untested line.
  - (e) **Rolls and luck:** Legendary per day, Mythical every N days per category, Secrets, the median day every category reaches ×3, announcements per server-day.
  - (f) **Paper-model agreement rows**, and the INFO comparisons that show where today's game differs from the targets.
  - (g) **Run facts:** n per key, batch check, CPU, the cadence shortcuts in force, the number-range maxima, the ledger findings.
  - (h) The defects found (the notes below) and the file paths.
- [ ] **Step 7: Verify.** Pick five numbers in the summary at random and find each in the JSON; fix any mismatch. The JSON and every CSV stamp show the same clean commit with `dirty = false`. `predictions.json` predates every trace.
- [ ] **Step 8:** Add one line to `docs/STATUS.md` item 11: "phase 4 done, checkpoint 3 pending", with the summary path.
- [ ] **Step 9:** Commit `git add tools/sim/out/baseline-checkpoint3.json tools/sim/out/baseline-checkpoint3-*.csv tools/sim/out/checkpoint3/predictions.json tools/sim/out/checkpoint3-summary.md docs/STATUS.md && git commit -m "Checkpoint 3: baseline of today's game (walls, income by source, acceptance facts, model agreement)"`.

---

## Notes for the phase-5 defect list (found while planning; not fixed in phase 4)

1. **Hard pity replaces instead of upgrading** (ActionReroll ~116-129).
   - On the roll where the Legendary counter reaches 50 (or Mythical reaches 200), the result is forced to an item of the pity tier, so a natural Mythical or Secret on that roll is downgraded.
   - The forced Legendary resets only the Legendary counter (~132-134).
2. **Battle Pass Premium bought in a session grants nothing until the next login.**
   - `PromptGamePassPurchaseFinished` has no BattlePassPremium branch (MarketplaceHandler ~28-38).
   - The receipt branch for it (~124) is unreachable, because ProductIds has no such key (Monetization ~28-40).
3. **TrainingSync is silently dropped** by ActionRouter's 0.15 s global limit whenever it lands within 0.15 s after another action (ActionRouter ~45-54, TickLoop ~135).
   - That loses XP and Bloodline-timer time and delays the job cycle.
   - About 2.7% of syncs while fishing and about 8.3% while fighting; the other half of the collisions drop the player's cast or turn instead. The baseline measures `syncsDropped`.
4. **The client sends no TrainingSync while `Combat.IsDungeon`, and the time is lost** (TickLoop ~127-138).
   - A run earns no job pay, XP or Bloodline timer; on return the job pays one cycle (the per-call defect).
   - After a lost auto-fight run the client sends nothing more, and server and client keep `IsDungeon = true` (ActionDungeon ~542-544, PageFight ~2560-2571, StateWatcher ~239-242/347-352). Syncs stay off until the next story fight, a relog or an AFK rejoin.
   - This comes from reading the code: confirm once in a Studio playtest.
5. **The gem accumulator is stripped at every save** (DataService.save ~186-189; ServerTick ~291 restarts it from 0). Each session boundary and AFK rejoin loses up to 59 s of gem progress; the 60 s auto-save strips only its copy.
6. **Promo codes are live and repeatable** (owner's live-hotfix list).
   - TESTING (15), GAMBLE (15) and FERNA (50 rerolls per category) are in Monetization.PromoCodes (~42-48), and RedeemCode ignores MaxUses (ActionMisc ~34-71). The three named codes give 80 rerolls per category; RELEASE and BLADGUYS add 4 more.
   - Rebirth does not restore `RedeemedCodes` (ActionRebirth ~110-167), so every code pays again after every rebirth.
   - The baseline excludes codes.
7. **Needs a Studio check:** `Daily.ClaimedTiers` saved as a sparse array (for example tiers {1, 3}) may come back with string keys, so a playtime tier could pay twice after a rejoin (ActionDaily ~81-83; DataService ~250-260 does not repair it). In the baseline, tiers are claimed in order, so the tables stay dense.
8. **ServerMain's economy gate fires on the first frame after ≥ 1.0 s**, so live playtime and gems run about 0.8% (up to 1.7%) slower than wall time. Cosmetic.
9. **Dungeon auto-fight sends `"__skip__"` when every skill is on cooldown** (PageFight ~3345-3357). The resolver skips that turn (CombatResolver ~393-394, ~981-983), where a nil pick would fall back to Punch (~553).
10. **Gems buy Auto Fish for 78** (ActionGemShop ~7-15; spec §10 "gems buy game passes").
    - Auto-fish then casts every 5 s through every online hour, about 275× the job at arc 0.
    - The gap grows with arcs (fishing 2^arcs against jobs 1.42^arcs).
11. **The crew fee is charged before the busy check** (ActionCrew ~88-100): deploying an already-deployed member takes the fee and then refuses.
12. **The offline cap is `Reward × 3600`** (ServerTick ~117-120). The comment says "1 hour", but it is 10 h of job pay, and it binds once `_BeliMult` passes 10 (free), 5 (VIP) or 3.33 (VIP+).
13. **The router cooldown key `ClaimEventReward` never matches** the client's `claimEventReward` action (ActionMisc ~122, PageEvents ~237), so event claims have no per-action cooldown.
14. **"+1 Crew Slot" bought with gems grants nothing.**
    - BuyWithGems sets only `Gamepasses.ExtraCrewSlot` (ActionGemShop ~27).
    - EquipCrew allows slot 4 only with `Crew.HasRobuxFourthSlot` (ActionCrew ~17), which only MarketplaceHandler sets (~31/110/121/168).
    - BuildCalculator ~445-449 writes `Crew.MaxSlots`, which nothing reads.
    - The behaviour's equip rule uses EquipCrew's own test, so it gets no RED toast at slot 4.
15. **AutoUpgrade has no off switch** (ServerTick ~318-350). No action clears `RebirthShop.AutoUpgrade`, and every online second, active minutes included, it spends Beli on the cheapest affordable upgrade with no reserve. An owner's rebirth Beli gate can stall until every next level costs more than the gap to the gate. idlerAuto measures it.
16. **The gem shop.**
    - Re-buying an owned pass answers with a MUTED toast and spends nothing (ActionGemShop ~55-57), though the UI keeps offering it.
    - The gem Skip Tier raises `BattlePassTier` past MaxTier (ActionGemShop ~86-88; spec §10); claims stop at MaxTier, so those gems buy nothing.

## Smaller options considered (not built)

- Keep sessions in memory instead of the real DataService round trip. That saves the DataStore shim but loses the gem-accumulator and mid-run strips (each under 1%).
- Skip AFK rejoins: about 0.9% of AFK time.
- Skip the router gate: syncs dropped by collisions (about 3-8%) would be paid.
- Use the phase-3 fight model for repeat fights: about −20% CPU, at a fidelity cost.
- Drop the minmaxer from the baseline (−21% CPU); phase 6 needs it anyway.
- Drop idlerAuto (−18% CPU, more if it reaches AutoUpgrade): phase 2's AutoUpgrade = 0 ruling would then stay untested.
- Fold `behavior.lua` into `progression.lua`: one file fewer, but about 1,000 lines in one module.

## Self-review

1. **Spec coverage.**
   - §8 item 7: progression.lua is the event-driven runner, resumable by batch and seed (P4.4, P4.6, P4.9).
   - players/*.lua (P4.6): schedule, activity mix, purchase rules (gem value rule, `Model.shopBuy` with a `rebirthContext`-shaped ctx), rebirth rule, the spender package, the minmaxer's 5 strategies, idlerRolls and idlerAuto.
   - Dependencies: the per-task map in Global Constraints, checked against each task's Consumes; `fishEV` lives in P4.5, so P4.5 does not wait for P4.8.
   - metrics.lua (P4.7): §7 rows per type, replay ratio, casual session gain, income share per source, Beli held against prices, number range, reward-rhythm gaps, announcements per server-day, efficiency spread. Build spread is phase 3's measurement and is not repeated here.
   - The ledger (P4.3) and `out/` CSV/JSON stamped with knobs and commit (P4.9).
   - §8 item 8: every phase-4 test follows the convention.
   - §9 item 4, the baseline acceptance: P4.8 and P4.11.
   - §11: batch doubling with a time check, CRN through per-player seeding (proved by `trace_independent_of_order`), predictions before the run, stamps.
   - The main plan's Testing upgrades: golden replay extended (P4.2); Lune vs Studio parity (P4.10, with `parity` now in run-lune.sh); mutants per test file; metamorphic "more play / more resources never slower" on the real run (P4.11 Step 5). Knob-varying metamorphic tests and g invariance stay with phase 6.
   - **PHASE 4 ENTRY map:**
     - (1) Players registry: P4.1.
     - (2) LastLogoutTime at logout: P4.4 `P:logout`.
     - (3) refreshShop timer: P4.4.
     - (4) router cooldowns in virtual time: P4.1 gate, used by P4.4.
     - (5) Rng stream per player: P4.4 seeding, P4.6 test.
     - (6) spender purchase path: P4.1 shims, P4.4 `P:purchase`.
     - (7) rt.misses (failing the run when unexpected, P4.6; skipped in Studio where `shared.rbx` is nil) and the refused-seed pin: P4.1; the extra probe seeds: P4.10.
     - (8) task.delay errors: P4.1.
     - (9) IsRunning, with sim_smoke, servertick and timestep under Lune: P4.1.
     - (10) golden replay extension: P4.2.
   - **Systems driven, or excluded with a reason:**
     - Driven: fights (all roles), dungeons, jobs (auto-cycle, switch, ClaimJob in the replay), fishing (manual and auto), crew, upgrades, training and Haki, rolls and stash, gear shop, daily/streak/challenges/playtime, Battle Pass, rebirth, Rebirth Shop (by `Model.shopBuy`), Paradise, gem shop (every item, by the value rule), offline pay, achievements (through dispatch).
     - AutoUpgrade: only idlerAuto can buy it (`Model.shopBuy` values it at 0). If fewer than 10% of idlerAuto players reach it, the report says the ruling is untested; the golden replay covers its code path either way.
     - Not reached in the baseline, covered by the golden replay:
       - the return gift: no schedule has a gap of 48 h or more (ServerTick ~52);
       - event claims: no event is active at T0.
     - Excluded: promo codes (defect note 6).
     - Not in today's economy: leaderboard, Index, friend boost, Determination.
   - **Cross-system checklist:**
     - 1 rebirth: real handler; kept/reset audited by the ledger and the rebirth tests; shop by `Model.shopBuy`.
     - 2 gacha supply: every source in the ledger, except the three stated above.
     - 3 money: the spender package; gem passes, Beli pack and Skip Tier valued by one rule; the VIP offline cap meets the `Reward × 3600` cap (model row).
     - 4 multipliers: real BuildCalculator.
     - 5 time: Review Focus 2-3, the sync grid and post-loss suppression, AFK and online cadence.
     - 6 player types: eight profiles plus 5 strategies.
     - 7 edges: fresh save, 2^53, the offline cap, special stage 58 excluded from walls.
     - 8 live safety: Global Constraints and P4.10's xpcall, real-clock check and collision check.
2. **Step scan.** Every test names its assertions with values; code steps give signatures and the rules tables. Algorithms appear only where tests don't fix them: event order, the rejoin rule, attribution, the session formula, the gem value rule, the shop ctx.
3. **Type consistency.** Used identically across tasks: `Env`, `P` (with `act`, `advanceTo`, `login`, `logout`, `purchase`), `Trace`, `Tm`, `Ledger.LABEL_OF` labels, `Behavior.ACTIONS`, profile keys, `Pred` and `Row`. Engine time is seconds since T0 everywhere.
4. **Review Focus.** Each line has its test in its owning task (P4.3, P4.4, P4.5 and P4.6).
5. **Proportion.** Tables and signatures only; no function bodies.

## Open questions for the reviewer

1. **idlerAuto may never reach AutoUpgrade.** 400 saved credits need about 8-9 rebirths, and rebirth 9 needs 51.2 B Beli and 256 M Bounty, so the 42-day horizon may end first. In that case phase 2's AutoUpgrade = 0 ruling stays untested ("untested by the baseline"), and the CPU stays at the base figure. Is a longer idlerAuto horizon worth its cost (up to 1.3 s per owner-day)?
2. **The gem value rule's two scales are rulings:** a one-day horizon for passes, and a roll worth 5M Beli (the gem shop's own exchange rate, which ties reroll packs with the Beli pack). Together with AFK auto-fish, they decide most of the idler's day 2.
3. **The shop ctx mixes scales.** It follows `Model.rebirthContext` field by field, but its inputs are today's: `alpha` from today's additive upgrade pools, `rollValue` from the paper model's target ladder (as the model does), and `remainingRebirths` and `shares` from the player's own record (marked R). Is that acceptable for checkpoint 3, given phase 5 replaces today's pools anyway?
4. **The post-loss dungeon sync suppression comes from reading the client code** (PageFight, StateWatcher). It removes job pay and XP after every lost auto-run. A one-time owner playtest should confirm it before checkpoint 3 leans on the dungeon rows.
5. **Client timing constants are rulings:** cast reaction 0.5 s, story turn 1.8 s, rejoin gap 10 s, no Jobs-page instant sync. fishEarly is reported at 0, 0.5 and 1.0 s; the others move income and XP by a few percent.
