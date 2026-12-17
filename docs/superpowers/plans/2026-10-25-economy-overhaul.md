# Economy Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace Pirate Incremental's year-old, per-system economy with one rule set (value curve, Build x Training x Legacy power, time-anchored gacha) whose numbers are derived from written targets and proven by a progression simulator that runs the real game code.

**Architecture:** One pure `Economy` module holds every knob and formula; one `Rewards` choke point performs every currency change; time and randomness are injectable (`Clock`, `Rng`); the per-second server loop is a callable `ServerTick`. A paper model (closed-form) and a simulator (real handlers, stubbed remotes) must agree before any number is trusted.

**Tech Stack:** Roblox Luau (server, client, shared modules), Rojo (`src/` sync), Roblox Studio over MCP (`tools/run.sh execute_luau`, `start_stop_play`, `screen_capture`), git, Python for one-off doc/data helpers.

**Spec:** `docs/superpowers/specs/2026-10-25-economy-design.md` (v5). Every task argues from it; section numbers below refer to it.

## How this plan is organised

The work has 7 phases. **Phase 1 is written as exact tasks below.** Phases 2-7 are written as deliverables, files, tools and acceptance checks; each one gets its own exact task list at its start, because its numbers and some of its interfaces come out of the phase before (the paper model decides the curves the rewrite implements). Owner checkpoints sit between phases; nothing in a later phase starts before the owner has seen the previous checkpoint.

| Phase | Delivers | Owner checkpoint |
|---|---|---|
| 1 Foundations | Clock, Rng, ServerTick, stubs, foundation tests. No number changes. | none (technical) |
| 2 Paper model | `tools/sim/model.lua`: targets to per-stage curves, wall margins, prices, exact gacha waits, consistency report | 1: impossible target combinations, base-number adjustments |
| 3 Measurement | stand-in fight model, measured item and boss power | 2: item power list (content review input) |
| 4 Simulator + baseline | full simulator on today's game; must reproduce known facts | 3: "how the old game really played" report |
| 5 Rewrite | `Economy`, `Rewards`, `Power`, `Gacha`, new features, deleted numbers | none until tuning |
| 6 Tune | two-speed search, robustness, error containment, speed budget | 4: trade-offs and final targets |
| 7 Verify + feel | fresh-seed validation, owner playtests via snapshot jump, docs | 5: sign-off |

## Global Constraints

- Every implementer, planner and reviewer reads `docs/superpowers/agent-context.md` first (the game in one page, rebirth keeps/resets/gives incl. the full Rebirth Shop, and the cross-system checklist). Reviewers apply that checklist to every task.
- Saves are wiped at relaunch; no save migration code. Compensation is not part of this work.
- After phase 5, no economic constant exists outside `ReplicatedStorage/Shared/Economy.lua` (server, client or data).
- Every Beli, Bounty and price stays below 1e15; every reward shown is at least 10; display uses 3 significant digits and K/M/B/T; prices are rounded to 2 significant digits.
- Offline pays exactly 25% of the online job rate, capped at 4 h / 8 h VIP / 12 h VIP+.
- Bounty comes only from fighting.
- Money buys speed and better rolls; free players can reach everything.
- Paid random items show every outcome's real odds (per item, including current luck), summing to 100%, before purchase.
- No fake near-misses. The tutorial is skippable and never pays; rewards attach to actions.
- Live game behaviour must not change during phase 1 (foundations are refactors only).
- The owner's Studio account holds a large late-game save. Tests and simulations always build fresh states from defaults and never read or write the owner's save; tools that need a playtest player in a chosen state (snapshot jump, first-session bot) use a separate Studio-only test profile (a different DataStore scope or key) so they can never overwrite or depend on the owner's data.
- One Studio instance is shared: never start a playtest while another task's compile checks or simulator runs are in flight; Edit-mode `execute_luau` fails during Play.
- Tests follow the existing convention: a `.lua` file under `tools/tests/` run with `bash tools/run.sh execute_luau tests/<file>.lua <Edit|Server>`, returning PASS/FAIL lines ending in `ALL PASSED`, `N FAILED: <failed check names, sorted>`, or `ERROR: <message>`; known failures are pinned per mode by exact last line.

## Review Focus

- A player rejoins after days away across a UTC day change: offline pay, return gift, day reset and streak are each granted once and correctly (owner: phase 1 Task 4 test `servertick_login_across_midnight`).
- A server hiccup delivers one huge `dt` (60 s or more): totals equal the same time in 1-second steps (phase 1 Task 5; failures recorded as known defects until phase 5).
- The simulator sets a virtual clock and forgets to reset it: the live game must always run on real time (phase 1 Task 2 test `clock_set_only_in_studio`).
- Rebirth while a fight, dungeon run or crew mission is active: no crash, no lost credits, no stuck state (phase 5 rebirth task).
- Two currency changes in the same frame (multi-roll plus a purchase): the ledger balances and nothing is double-granted (phase 5 Rewards task).

---

## Phase 1: Foundations (exact tasks)

### Task 1: Branch, test runner, baseline of existing tests

**Files:**
- Create: `tools/tests/run-all.sh`
- Create: `tools/tests/known-failures.txt`

**Interfaces:**
- Produces: `bash tools/tests/run-all.sh [Edit|Server]` runs every `tools/tests/*.lua`, prints one line per file (`PASS name` / `FAIL name: <last line>` / `XFAIL name` when listed in `known-failures.txt`), exits non-zero on any unexpected FAIL.

- [ ] **Step 1:** `git checkout -b economy-overhaul`.
- [ ] **Step 2:** Write `run-all.sh`: loop over `tools/tests/*.lua`, call `bash tools/run.sh execute_luau tests/$f ${1:-Edit}`, grep the output for `ALL PASSED`; a file named in `known-failures.txt` that fails prints `XFAIL`, one that passes prints `XPASS` (so fixed defects get noticed).
- [ ] **Step 3:** Run it in Edit on the unchanged game. Record every currently failing test in `known-failures.txt` with a one-line reason. Expected: the 8 existing tests run; any pre-existing failures are listed, not fixed here.
- [ ] **Step 4:** Commit: `git add tools/tests/run-all.sh tools/tests/known-failures.txt && git commit -m "Test runner and baseline of existing tests"`.

### Task 2: `Clock` module and migration of economy time reads

**Files:**
- Create: `src/ReplicatedStorage/Shared/Clock.lua`
- Create: `tools/tests/clock.lua`
- Modify (replace `os.time()` / `tick()` with `Clock.now()`): `src/ServerScriptService/Server/Actions/ActionCrew.lua` (5 sites), `ActionDaily.lua` (2), `ActionFight.lua` (1), `ActionFishing.lua` (1), `ActionJobs.lua` (3), `ActionMisc.lua` (2), `ActionShop.lua` (4), `ActionTrain.lua` (3), `ActionEvents.lua` (1), `src/ServerScriptService/Server/BuildCalculator.lua` (1), `EventService.lua` (1), `MarketplaceHandler.lua` (1), `AchievementChecker.lua` (1), `ServerMain.server.lua` (9).
- Not migrated (real time on purpose; whitelisted in Task 6): `ActionRouter.lua` (rate limit), `AnalyticsService.lua`, `LeaderboardService.lua`.

**Interfaces:**
- Produces: `Clock.now(): number` (whole seconds, same meaning as `os.time()`); `Clock.set(fn: () -> number)` (Studio only: errors when `RunService:IsStudio()` is false); `Clock.reset()`; `Clock.isVirtual(): boolean`.

- [ ] **Step 1: Write the failing test** `tools/tests/clock.lua`: `clock_default_is_real` (`math.abs(Clock.now() - os.time()) <= 1`); `clock_set_and_reset` (after `Clock.set(function() return 1000 end)`, `Clock.now() == 1000` and `Clock.isVirtual() == true`; after `Clock.reset()`, back within 1 s of `os.time()`); `clock_set_only_in_studio` (with `RunService:IsStudio` stubbed to return false, `pcall(Clock.set, ...)` returns false).
- [ ] **Step 2:** Run `bash tools/run.sh execute_luau tests/clock.lua Edit`. Expected: FAIL (module missing).
- [ ] **Step 3:** Implement `Clock.lua` (module-level override function, `os.time` default). Load it in tests from source with `loadstring(module.Source)()` so Edit-mode caching can't serve a stale copy.
- [ ] **Step 4:** Run the test. Expected: `ALL PASSED`.
- [ ] **Step 5:** Migrate the listed sites, one file per edit, requiring `Clock` the way each file requires its other shared modules.
- [ ] **Step 6:** Run `bash tools/tests/run-all.sh Edit`. Expected: same results as the Task 1 baseline (no behaviour change).
- [ ] **Step 7:** Commit `"Clock module; economy code reads time through it"`.

### Task 3: `Rng` module and migration of economy randomness

**Files:**
- Create: `src/ReplicatedStorage/Shared/Rng.lua`
- Create: `tools/tests/rng.lua`
- Modify (replace `math.random` / unseeded `Random.new()`): `ActionCrew.lua` (4), `ActionDungeon.lua` (5), `ActionFight.lua` (2), `ActionReroll.lua` (3), `BuildCalculator.lua` (8), `src/ServerStorage/CombatResolver.lua` (15).
- Not migrated: `Progression.getDailyTasks` (`Random.new(dayNumber * 31337)`, deterministic by design; whitelisted).

**Interfaces:**
- Produces: `Rng.next(): number` in [0, 1) (replaces `math.random()`); `Rng.int(a: number, b: number): number` inclusive (replaces `math.random(a, b)`; `math.random(n)` becomes `Rng.int(1, n)`); `Rng.seed(n: number)` (Studio only, like `Clock.set`); `Rng.reset()`.

- [ ] **Step 1: Write the failing test** `tools/tests/rng.lua`: `rng_seed_reproducible` (seed 42, draw 100 values twice, identical); `rng_int_bounds` (10,000 draws of `Rng.int(3, 7)` all in [3, 7] and every value hit); `rng_next_range` (10,000 draws in [0, 1)); `rng_seed_only_in_studio`.
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Implement `Rng.lua` around one `Random` object (default seed from `os.clock()` at load).
- [ ] **Step 4:** Run it. Expected: `ALL PASSED`.
- [ ] **Step 5:** Migrate the listed sites, preserving each call's semantics exactly (`math.random()` vs `math.random(a, b)` vs `math.random(n)`).
- [ ] **Step 6:** Start a playtest; run `bash tools/run.sh execute_luau sim/combat.lua Server` with `runs = 1000`; the first-fight win rate must match the pre-change value recorded before Step 5 within 3 percentage points (the existing combat simulator; flaws doc: about 21-26%). Stop the playtest.
- [ ] **Step 7:** `run-all.sh Edit`: same as baseline. Commit `"Rng module; economy and combat randomness is injectable"`.

### Task 4: `ServerTick` extraction

**Files:**
- Create: `src/ServerScriptService/Server/ServerTick.lua`
- Create: `tools/tests/servertick.lua`
- Modify: `src/ServerScriptService/Server/ServerMain.server.lua` (move the bodies of the return gift and offline earnings in RF_LoadData, lines about 150-269, and the Heartbeat economy work, lines about 443-567: playtime, gem tick, UTC day reset, auto-fish, auto-upgrade, shop refresh)

**Interfaces:**
- Produces: `ServerTick.onLogin(state, awaySeconds: number, ctx): table` (returns the same offline/return payload table RF_LoadData sends today); `ServerTick.step(state, dt: number, ctx)` (all per-second economy work for one player); `ctx = {player = Player, services = services, now = Clock.now()}`.
- Consumes: `Clock.now()`, `Rng` (Tasks 2-3).

- [ ] **Step 1: Write the failing test** `tools/tests/servertick.lua` (uses `tools/sim/stubs.lua` from Task 7 if present, else an inline stub): `servertick_offline_matches_formula` (state with a known best job and `_BeliMult`, away 3,600 s: payout equals `floor(Reward / Duration * beliMult * 0.25 * 3600)`); `servertick_offline_cap` (away 10 days, free player: payout equals the 4 h value); `servertick_playtime_accumulates` (`step(state, 5, ctx)` adds 5 to `Daily.PlaytimeSeconds`); `servertick_login_across_midnight` (Clock set to 23:59:30 UTC, away 2 days: day reset fires once, return gift once, streak rules unchanged).
- [ ] **Step 2:** Run it. Expected: FAIL.
- [ ] **Step 3:** Move the code into `ServerTick` unchanged in meaning; ServerMain's RF_LoadData calls `onLogin`, the Heartbeat calls `step(state, 1, ctx)` once per second as today.
- [ ] **Step 4:** Run it. Expected: `ALL PASSED`.
- [ ] **Step 5:** Playtest smoke: start play, wait 70 s, read console for errors, check `Daily.PlaytimeSeconds` grew by about 70 and one gem was granted (`execute_luau` in Server). Stop play.
- [ ] **Step 6:** `run-all.sh Edit`: same as baseline. Commit `"ServerTick: per-second economy work and login payouts are callable"`.

### Task 5: Time-step test (records today's defects)

**Files:**
- Create: `tools/tests/timestep.lua`
- Modify: `tools/tests/known-failures.txt`

**Interfaces:**
- Consumes: `Clock`, `ServerTick.step`, `ActionTrain.TrainingSync`, stubs.

- [ ] **Step 1: Write the test**: for each timed system, run 3,600 one-second steps and one 3,600-second step from identical states (same `Rng` seed) and compare: `timestep_playtime`, `timestep_physical_xp`, `timestep_haki_xp`, `timestep_job_pay`, `timestep_bloodline_timer`, `timestep_gem_tick`, `timestep_auto_fish` (equal within 0.5%).
- [ ] **Step 2:** Run it. Expected: playtime and XP PASS; `timestep_job_pay` (pays at most one cycle per call), `timestep_bloodline_timer` (one roll per call), `timestep_gem_tick` (counts calls, not seconds) FAIL. These are spec section 10 defects.
- [ ] **Step 3:** Add the failing ones to `known-failures.txt` with "fixed in phase 5". `run-all.sh` shows them as XFAIL.
- [ ] **Step 4:** Commit `"Time-step test; records current time-step defects"`.

### Task 6: Raw-time / raw-random / client-constant guard

**Files:**
- Create: `tools/tests/no_raw_time.lua`

**Interfaces:**
- Produces: a test that walks `ServerScriptService`, `ServerStorage` and `ReplicatedStorage` module sources in Studio and fails on `os.time(`, `tick()`, `math.random`, `Random.new(` outside a whitelist (`Clock.lua`, `Rng.lua`, `ActionRouter.lua`, `AnalyticsService.lua`, `LeaderboardService.lua`, `Progression.lua` daily tasks). A second check, `client_has_no_economy_constants`, scans `StarterPlayer` client sources for the copied constants listed in the survey (`1.42`, `NeedBeli`, `HARD_PITY`, `OFFLINE_RATE`, `ARC_SCALING`, `20000 *`); it is listed in `known-failures.txt` until phase 5.

- [ ] **Step 1:** Write the test.
- [ ] **Step 2:** Run in Edit. Expected: raw-time and raw-random checks PASS (after Tasks 2-3); client-constants check FAIL, recorded as XFAIL.
- [ ] **Step 3:** Commit `"Guard test: no raw time or randomness in economy code"`.

### Task 7: Simulator stubs and a handler smoke test

**Files:**
- Create: `tools/sim/stubs.lua`
- Create: `tools/tests/sim_smoke.lua`

**Interfaces:**
- Produces: `Stubs.services(): table` with the fields ServerMain builds (`PrototypeData`, `CombatResolver`, `Utils`, `GameConstants`, `DataService`, `LeaderboardService`, `EventService`, `BuildCalculator`, `AchievementChecker`, `Analytics`, and `RE_Toast`, `RE_StateUpdate`, `RE_CombatLog`, `RE_ArcCleared`, `RE_HakiUnlock`, `RE_LeaderboardData`, `RE_Announce` as recorders with `:FireClient` / `:FireAllClients` appending to `Stubs.events`); `Stubs.player(userId: number): table` (`UserId`, `Name`, `DisplayName`); `Stubs.events: {{remote: string, payload: any, t: number}}`. DataService `getState`/`setState` keep states in a table; LeaderboardService and Analytics are no-ops. `task.spawn` inside handlers is acceptable as-is in a Server playtest.

- [ ] **Step 1: Write the test** `sim_smoke.lua` (Server datamodel, during a playtest): fresh `CreateState()`; `ActionJobs.StartJob` Odd Jobs; advance `Clock` by 10 s; call `ActionTrain.TrainingSync` with `DeltaTime = 10`; assert Beli increased by the current formula's value; assert a toast was recorded; call `ActionFight.InitFight` for arc 1 stage 1 and `TakeTurn` until done; assert `Combat` ended and the recorded events include a combat log.
- [ ] **Step 2:** Run it. Expected: FAIL (stubs missing).
- [ ] **Step 3:** Implement `stubs.lua` (pattern: `tools/tests/phase0-exploits.lua` lines 6-10).
- [ ] **Step 4:** Run it. Expected: `ALL PASSED`.
- [ ] **Step 5:** Commit `"Simulator stubs and handler smoke test"`.
- [ ] **Step 6: Golden replay.** Create `tools/sim/replay.lua` and `tools/tests/replay_golden.lua`: a fixed, scripted session of about 200 actions from a fresh save (fights, rolls in every category, fishing casts, job start and syncs, upgrades, a crew mission, daily claims, a rebirth) driven through the real handlers with `Rng.seed(12345)` and a virtual `Clock` advancing a fixed amount per action. The test hashes the final state (stable key order, integers below 2^53 written exactly, %.6g only for fractions; plus a digest of events sent to the player) and compares it with the hash pinned in `tools/tests/golden/replay.txt`. Record the pin now, BEFORE Task 4; Tasks 4-6 must keep it identical, and any later intentional change re-pins it with a stated reason in the commit.
- [ ] **Step 7:** Commit `"Golden replay test pins current behaviour"`. Phase 1 is done when Task 8 is also complete: `run-all.sh` shows only baseline results plus documented XFAILs.

### Task 8: Lune runtime for the simulator (owner decision 2026-10-25: big simulations run in Lune, Studio for spot-checks)

**Files:**
- Create: `tools/sim/lune/run.luau` (entry point), `tools/sim/lune/rbx.luau` (shims), `tools/sim/lune/README.md` (one paragraph: how to run)
- Uses: `C:\Users\silje\Tools\lune\lune.exe` v0.10.5

**Interfaces:**
- Produces: `lune run tools/sim/lune/run.luau <script.lua> [args]` runs a simulator script against the real modules in `src/` with these shims: `game:GetService(name)` and `script` / `WaitForChild` / `FindFirstChild` resolving the Rojo layout (`default.project.json`) to files; `require(moduleRef)` loading the mapped file once (cache per run); `RunService:IsStudio()` true; `task.spawn` / `task.wait` / `task.delay` (inline or virtual-clock based); `Random`, `os.clock`; remotes come from `tools/sim/stubs.lua`; the `Players` service is shimmed in `rbx.luau` (returning registered simulated players is a phase-4 entry item). Anything unshimmed errors loudly with the missing member's name.
- Consumes: `Clock`, `Rng`, `Stubs`, `replay.lua` (Tasks 2, 3, 7).

- [ ] **Step 1: Write the failing parity test** `tools/sim/lune/parity.luau`: runs `replay.lua` under Lune and prints the state hash; the test passes when it equals the Studio-pinned hash in `tools/tests/golden/replay.txt`.
- [ ] **Step 2:** Run `lune run tools/sim/lune/run.luau tools/sim/replay.lua`. Expected: FAIL (shims missing).
- [ ] **Step 3:** Implement the shims, adding only what the replay touches; every unshimmed access errors with its name.
- [ ] **Step 4:** Run the parity test. Expected: hash identical to the Studio pin. Also run `tools/sim/combat.lua` under Lune with the same seed as a Studio run and compare win counts exactly.
- [ ] **Step 5:** Commit `"Lune runtime: real game modules run outside Studio; parity with Studio proven"`.

---

## Testing upgrades (owner request 2026-10-25: "think of other things that will improve our testing")

Each item lands in the phase named; each phase's exact task list includes its tests.

| Test | What it proves | Phase |
|---|---|---|
| Golden replay hash | refactors change nothing, down to the last Beli | 1 (Task 7) and every refactor after |
| Lune vs Studio parity | the Lune shims don't change results | 1 (Task 8), re-run whenever shims change |
| Mutation checks | tests have teeth: 2-3 deliberate formula breaks per test file must turn it red | every phase |
| Action fuzzing | random and malicious payloads (negative, huge, wrong-type counts, fake `Repeat`) never crash, never go negative, never grant past the rules: the automated client-trust audit | 5 (all handlers) |
| Odds truth test | a million rolls per category in Lune match the displayed odds (chi-square), as Roblox's paid-random-items policy requires | 5g |
| Monotonic and metamorphic tests | more upgrades never weaker, higher rarity never weaker, more play never slower, double play time about halves milestones, g invariance | 2 (model), 4 and 6 (simulator) |
| Save round-trip and size | a simulated save survives serialize and load unchanged (fractional Beli) and stays well under the 4 MB DataStore value limit with a full Index | 5b |
| Performance budget | `ServerTick.step` for a full server stays within a fixed per-second budget | 5e |
| One-year soak | a year of simulated play stays inside the number range and precision | 6 |
| First-session bot | an automated Studio playtest clicks through the first 10 minutes like a new player and times each onboarding step | 5h and 7 |

## Phase 2: Paper model (deliverables; exact tasks written at phase start)

- **File:** `tools/sim/model.lua` (pure Luau, no Roblox objects; run in Edit via `loadstring` of its source).
- **Delivers:** the target timeline per player type (spec section 7) turned into per-stage target times; income-hours per day per type; the regular player's expected power trajectory (compounding upgrades as a power law of minutes invested, rolls as expected jumps, legacy steps); per-stage threats and wall margins `M = exp(r x targetWallTime)`; the training-only clearability check; price tables in minutes; exact gacha wait distributions per category (Markov chain over dry streak with luck and pity); predictions for every section-7 target per type; a consistency report flagging impossible combinations (round 2 flagged the active-player speed).
- **Tests:** `tools/tests/model_math.lua`: Markov mean equals `1/p` with no luck and no pity; geometric cost sum closed form equals a loop; wall formula inverse round-trips; invariance: model outputs identical for g = 1.8 and 2.2.
- **Tools:** Write/Edit, `run.sh execute_luau` (Edit), Artifact (report page).
- **Checkpoint 1 (owner):** impossible targets and proposed base-number changes, as a page with charts and a chat summary.

## Phase 3: Measurement

- **Files:** `tools/sim/fightmodel.lua`, `tools/sim/itempower.lua`, outputs under `tools/sim/out/`.
- **Delivers:** a stand-in fight model (win chance and turns vs power ratio; logistic fit) validated on fresh fights it was not fitted on; measured power for every item (equivalent damage multiplier by bisection over CombatResolver runs) and every boss ("effectively N x its stats"); the rarity-order violations list.
- **Tests:** holdout error below a stated bound per stage role; bisection converges for every item.
- **Tools:** `start_stop_play`, `run.sh execute_luau` (Server), chunked runs.
- **Checkpoint 2 (owner):** item power list (input for the later content review).

## Phase 4: Simulator and baseline

- **Runs in Lune** (Task 8), with a sample of runs repeated in Studio as a parity spot-check.
- **Files:** `tools/sim/progression.lua` (event-driven runner, resumable chunks), `tools/sim/players/{active,regular,idler,casual,spender,minmaxer}.lua`, `tools/sim/metrics.lua` (section-7 metrics, reward-rhythm gaps from recorded events, return hooks at logout, announcements per server, efficiency spread of available purchases, build spread top vs mid), ledger by state diff per action, `tools/sim/out/*.csv` stamped with knobs and commit.
- **Acceptance:** on today's unchanged game it reproduces about 3 in 4 new players losing fight 1, fishing about 140x jobs early, luck stuck at x3 for veterans, the Battle Pass finishable by about 13 h of AFK, and agrees with the paper model where the model applies.
- **Tools:** Lune (`tools/sim/lune/run.luau`) for all simulation; Studio (`start_stop_play`, `run.sh` Server) only for parity spot-checks; Artifact (baseline report page). Phase-4 entry items are listed in the ledger (`PHASE 4 ENTRY`).
- **Checkpoint 3 (owner):** "how the old game really played": where players hit walls, where income came from.

## Phase 5: The rewrite (sub-phases; each starts with its own exact tasks and ends with tests plus a simulator smoke run)

- **5a `Economy.lua`:** knobs and pure functions (spec section 8 list), seeded with the phase-2 values. Test `economy_rules.lua` (spec section 8).
- **5b `Rewards.lua` (new choke point):** `Rewards.grant(state, currency, amount, source, ctx)` / `Rewards.spend(...)` for Beli, Bounty, gems, credits and rerolls: fractional Beli, AFK cap accounting, friend boost, event multipliers, ledger hook, Roblox economy analytics events. Replace the 26 direct Beli writes and every gem/reroll/credit write. Guard test: no currency field written outside `Rewards`.
- **5c `Power.lua` (split out of BuildCalculator):** Build x Training x Legacy, compounding upgrades, rarity ladder, gear stats all counted, caps in one place, EDPS x EHP. Data: `Pools.lua` items keep their stat mix and passives, lose hand-set magnitudes. Test: rarity order rule (weakest item of a rarity beats the strongest of the rarity below, by measured power from phase 3). Delete: the "half after 10 rebirths" rule, additive pools.
- **5d Enemies:** `StoryArcs.lua` keeps names, mechanics and relative HP/damage/speed shapes; magnitudes come from `Economy.stageThreat`. Special stages listed. Determination in CombatResolver plus a fight-screen chip. Stage table tool (`tools/sim/stagetable.lua`) prints every stage's threat, rewards and target time. Delete: dungeon `ARC_SCALING` table, hidden "easier after 5 losses" rule, mismatched dungeon comments.
- **5e Income:** job pay on server time in `ServerTick` (one formula; delete the three payout paths), fishing, fights (server decides first clear; delete trust in the client `Repeat` flag), dungeons, crew, offline, daily/playtime/challenges, Battle Pass XP, AFK cap, friend boost. Client-trust audit: every economic action computes its amounts on the server (TrainingSync `DeltaTime` no longer drives pay). Delete: passive Bounty, unused multipliers or wire them (`_JobSpeedMult`, `_StaminaMult`, `_CrewSpeedMult`, `_EquipLuck`, unused events).
- **5f Prices:** upgrades (compounding, minutes), gear shop, restock, rebirth (gate, x1.3 up to prestige 5, credits after), Rebirth Shop, gem shop (no game passes), Robux grants in hours of income, Starter Pack product, Paradise Rebirth enforced as the server gate for New World arcs, gem Skip Tier capped at MaxTier and auto-claiming, VIP/VIP+ XP bonuses either implemented or removed from Monetization.lua (owner picks at the start of 5f). Delete: raw Beli grants (50M packs), `SHOP_RARITY_PRICE`.
- **5g `Gacha.lua`:** per-category weights, luck, pity, reset rule, `itemOdds`; odds disclosure on the Rerolls page and every paid purchase screen; regional restriction (Roblox PolicyService API confirmed in the engine reference first); rate-limited announcements; Index (state, server, set rewards, page).
- **5h Onboarding:** unlock order from `Economy`, skippable tutorial with action rewards, delete the client-trusted `CompleteTutorial` grant, onboarding funnel events, desire-moment events (first wall, first Legendary seen, first boss loss) for a later offer system.
- **5i Client:** remove the about 25 formula copies (JobsView, FishingView, ShopView, UpgradesView, RebirthView, PageHub, PageHome, PageRebirth, RobuxView, DungeonView, CrewView, DailyView, RerollsView, TickLoop, LiveUpdaters); best-value highlight; goal-gradient bars. `client_has_no_economy_constants` leaves `known-failures.txt`.
- **Tools:** Read/Grep/Edit/Write, `run.sh`, `start_stop_play`, `screen_capture` for UI, parallel subagents only for independent client files (Studio checks serialized), a fresh reviewer agent at the end of 5c, 5e and 5g.

## Phase 6: Tune

- **File:** `tools/sim/tune.lua`.
- **Delivers:** two-speed search (paper model searches, simulator corrects); knob-influence table; error containment (every knob +/-10%, no milestone moves more than 20%); robustness (behaviour +/-30%, play time halved: milestones stretch at most 2.5x); speed budget per paid item; min-maxer report; g invariance check; common seeds while tuning, fresh seeds for the final check; predictions recorded before each run.
- **Checkpoint 4 (owner):** a page per tuning round plus a chat summary; owner decides any trade-offs.

## Phase 7: Verify and feel

- All tests pass (no XFAIL left except documented content-review items); the final run on fresh seeds passes section 7.
- Owner playtests key points with the snapshot jump (Studio-only command loading a simulated save); feel adjustments (g, number display, jackpot rates, onboarding values) re-run the simulator.
- `docs/STATUS.md` updated; branch merged to main.
- **Checkpoint 5 (owner):** sign-off.
