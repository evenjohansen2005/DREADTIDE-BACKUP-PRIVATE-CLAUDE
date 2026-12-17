# STATE: one page for a fresh session (read this instead of the long ledger)

Written 2026-10-26 from `.superpowers/sdd/2026-10-25-economy-overhaul/progress.md` and `git log`; checked against the ledger and git on 2026-10-26. If it disagrees with the code or the ledger, they win; fix this page.
Branch `economy-overhaul`. Not merged to master (owner merges). Owner gates phase 5.

## Where we are
- Phases 1-4 DONE (foundations, paper model, item-power measurer, simulator). Suite 21 PASS.
- Phase 5 started (the phase-5 plan is not written yet). Done: P5.0 and P5.0b paper checks, P5.1 and P5.1b Rewards choke point (Beli, Gems, Bounty, rerolls, rebirth credits; guard test `rewards_guard`; golden replay unchanged).
- Last commits: cc2837a (5.1b), 6065c39 (5.1), e569783 / 02bccb2 (P5.0).
- No players. No live hotfixes. The ledger's phase-5 defect list (37 items: the consolidated list under "PHASE-5 DEFECT LIST" in `.superpowers/sdd/2026-10-25-economy-overhaul/progress.md`, items 1-10 plus additions 11-37; spec section 10's 24 bullets are folded into item 9) is a phase-5 requirement.

## Owner decisions for phase 5 (rounds 1-6)
Owner-confirmed unless tagged PROVISIONAL (a ruling Claude made in the ledger that the owner has not explicitly confirmed; owner can overrule) or OPEN.
- The game holds about ONE WEEK of content. Focus is day 1 and days 1-7. Day 28 is not a target. Weekly updates later; do not plan for them.
- Rebirth KEEPS training, upgrades, Haki and Physical (round 6, Roblox-simulator style).
- Rebirth resets Beli and story progress (you skip back below your record). Round 6 says nothing more about other resets.
- Rebirth gives x1.3, 20 rolls, and points only from NEW best-ever records: story stages and dungeon depth beyond the best-ever (owner yes).
- Rebirth gate = a few new records since the last rebirth (owner yes). The earlier "escalating stage gate" (round 4) was a proposal, replaced by this. Story stages gate early, dungeon floors after the story cap (round 5 proposal, inside the yes).
- Leaderboard uses deepest floor and lifetime points, never rebirth count (round 5 proposal; the later owner yes names only points, gate and New World, so not explicitly confirmed).
- Skip (auto-clear) of stages below your record is valid, only with the power to beat them (round 3). The "about 2x the stage power" figure and "otherwise a normal fight" are PROVISIONAL.
- First-clear rewards pay once per save. A skipped stage after rebirth pays a repeat clear (owner yes 2026-10-26).
- New World opens after 3 rebirths (not 5) (owner yes 2026-10-26).
- PROVISIONAL: Momentum (online income and training boost until the old record; offline excluded). Not in the owner's round-6 rebirth list (x1.3 + record points + 20 rolls).
- Online pays the full job rate (AFK online = full pay). No AFK detection.
- Offline free stays 50% (owner, round 3; the old spec said 25%). The hour caps and VIP rates are PROVISIONAL: free 4 h, VIP 60% / 8 h, VIP+ 75% / 12 h.
- Active player earns about 2.75x idle per hour. Idle is not gutted ("reward active, don't gut idle"). Players play 1-3 h a day. A daily cap on time-only rewards for everyone is PROVISIONAL.
- Owner: arc 13 in 6-7 days is "crazy progress" (too fast). PROVISIONAL pace: a regular player (1.5 h/day) reaches the story end around day 7, Paradise around day 4, first rebirth worth it after about 1.5-2 h of play.
- PROVISIONAL: onboarding funnel events are un-deferred (first-day drop-off is the main metric); economy/progression events stay deferred. Owner round 1 had deferred funnel analytics.
- DEFERRED (owner round 1): Index page, friend boost, Starter Pack and Robux ladder. Monetization is discussed after phases 5-6.
- Studio check DROPPED by owner for now (Rewards load order is caught at first playtest). P4.10 Studio parity is dropped with it (owner, 2026-10-26); the owner's first playtest is the Studio check.
- Values (points per record, gate counts, shop prices) are set in phase 6. Phase 5 builds the rules.
- OPEN: P5.0c result (in flight, nothing committed yet). P5.0b (79fab7b on `p5-model`) found rebirth NOT worth it inside the week when training is wiped; keeping training (round 6) should fix it and P5.0c must confirm (saturation, gates, shop prices: small 50-60, big 150, AutoUpgrade 200).

## In flight (launched 2026-10-26; none of this is merged or in the code map)
- P5.0c paper check of keep-training rebirth (opus, worktree `Ny mappe-p3`, branch `p5-model`). OPEN.
- Test runner: parallel and quick mode (sonnet, main checkout: tools/tests, run-lune.sh; uncommitted edits there). OPEN.
- Simulator speed, `--knobs`, realism gaps (opus, `Ny mappe-p4`, branch `p5-sim`; uncommitted edits in tools/sim; a `task-sim-speed-report.md` exists in the ledger folder but the ledger does not say it is done). OPEN.
- P5-fix (sonnet, worktree `Ny mappe-p5fix`, branch `p5-fix` from cc2837a): server-decided first clears once per save (`Story.BestStageEver`) and a New World server gate; the golden may re-pin with a reason. OPEN.
- Docs verifier (this check).

## Next
1. Merge `p5-model` and `p5-sim` into `economy-overhaul`.
2. Write the lean phase-5 plan (sub-phases, 3 reviews, defects mapped). Owner approves before design code.
3. Build: Economy module and knobs, rebirth rewrite (5.5), skip replay, records-based points, (first-clear by server only, which kills the `Repeat` flag, is already in flight as P5-fix), enemies from stage-threat formula (dungeon floors rise smoothly), offline tiers, momentum.
4. Later in phase 5: simulator speed (effEvery), defects 1-37, funnel events, client pages read `Economy`.
5. Parked: rebirth wrappers `{Currency=..}` / `{Rerolls=..}` in ActionRebirth (clean up at 5.5).

## Lean working rules
- At most 1 fix round per task.
- Batch review findings. Park the minors in the ledger.
- Cheap model (Sonnet or Lune scripts) for mechanical work. Opus for design and paper models.
- Batch tool calls, run agents in parallel, use Lune not Studio.
- Proven results, not "feel": predictions written before runs.
- Say what is wrong with the game. Nothing existing is sacred.
- Budget: owner allowed up to about 7% more weekly usage, from 93% (resets 2026-10-28 ~14:00 UTC).

## Where the details live
- Agent briefing: `docs/superpowers/agent-context.md`. Code map for phase 5: `docs/superpowers/phase5-codemap.md`.
- Spec: `docs/superpowers/specs/2026-10-25-economy-design.md` (section 8 components, section 10 defects, section 14 base numbers).
- Plans: `docs/superpowers/plans/2026-10-25-economy-overhaul.md`, `-phase2.md`, `-phase3.md`, `-phase4.md`. The phase-5 plan does not exist yet.
- Ledger: `.superpowers/sdd/2026-10-25-economy-overhaul/progress.md` (read "PHASE 5 PLANNING" and "RESUME BLOCK v4" and everything after it).
- Reports: `.superpowers/sdd/2026-10-25-economy-overhaul/task-P5.0-report.md`, `task-P5.0b-report.md`, brief `task-P5.0-brief.md`.
- Paper model: `tools/sim/model.lua`, design file `tools/sim/designs/week.json`. Simulator: `tools/sim/`.

## Latest (2026-12-06: task 5.2a done on branch `p5-power`, 5.2b next)
- **Build for change (owner, 2026-12-06):** the game is years old and unfinished; skills, fruits, bosses, pages and combat rules may be replaced. Rules read `Economy` knobs and rarity, never named content; tests find content by role. The owner delegated the order ("do what you feel is best"; combat should be "Pokemon-advanced"): see `docs/game-bible/07-decisions.md`, 2026-12-06. In short: finish 5.2, then combat on paper (rules 2.0 + elements + the final skill set), a new-engine slice on arcs 1-3, the fight-independent economy tasks (5.4, 5.5, 5.6) whenever there is usage, the fight-dependent ones (5.3, 5.7, 5.8) after the engine, and number tuning (phase 6) last.
- **5.2a DONE** on `p5-power` (from `economy-overhaul`; not merged back): skill-synergy name map (54c74a6, pin unchanged, applyBuildBonuses 272 -> 95 us on 50 seeded full builds), then caps from `Economy` (stored stats capped), player defense `def/(def+100)`, the enemy's anti-dodge instead of the player's own, heals up to the fight's max HP. Suite `power_rules` (6 tests). Report: `.superpowers/sdd/2026-10-25-economy-overhaul/task-5.2a-report.md`.
- **5.2a moved the simulator too:** `tools/sim/fightmodel.lua` copies the defense, dodge and regen rules, so it, `fightmodel_math`, one mutant and two measurement tests changed with it. Its fitted coefficients are still the phase-3 fit (refit is phase 6).
- **Found by 5.2a (parked in the ledger):** enemy AntiDodge was authored while it did nothing; 36 of 55 are at 55+ and cancel all stat dodge (only Observation Haki's own bonus still dodges). The player's own anti-dodge is now a dead stat sold in four places.
- **NEXT: 5.2b** (Build x Training x Legacy). Read the "Corrections (2026-12-06)" block under 5.2b in the phase-5 plan first: the plan's item-budget wording is half the paper model's. Then REVIEW A.
- A full `run-lune.sh` takes about 10 minutes on this machine.

## Earlier (end of 2026-10-26, work paused until Wednesday 2026-10-28)
- Done and committed on economy-overhaul: Rewards choke point (6065c39, cc2837a); first clears once per save + New World server gate (d040de3); paper model rules + one-week design verified (79fab7b, 2cc4471: rebirth KEEPS training works; momentum DROPPED); simulator speed-up 1.3-1.6x + --knobs (188f4f6); parallel test runner --only/--changed (c51eeed); phase-5 plan (79dcc1c, amended 7377de3); task 5.1 Economy.lua (16bab23); leaderboard fix + refresh countdown (ff93db4). Last full suite: 23 PASS, 0 FAIL.
- Owner amendments to the plan (apply before 5.2; 5.1 already uses them): rebirth gates = arc BOSS kills (stages 37 Desert Kingdom boss, 49 Shipwright City boss, 68 Great Prison boss); dungeon-depth rebirth points and the "new floors" gate only AFTER the final arc; KEEP the Paradise Rebirth Bounty requirement; fight 1 can NEVER be lost (100%, worst-case test); VIP "+XP" text removed; Rebirth Credit Boost removed; pity/rerolls/items/fruits/gear/crew always survive rebirth; 40-round cap is only a safety net.
- NEXT: task 5.2 (power: 5.2a combat maths/caps/skill lookup map, 5.2b Build x Training x Legacy, Review A). Opus, ~5-7 h, ~3-5% weekly. Start in a FRESH session: "Read docs/superpowers/STATE.md and docs/superpowers/plans/2026-10-26-economy-phase5.md, then continue phase 5 from task 5.2."
- Later: full all-pages visual defect sweep in Studio at 5.8 (known: Battle Pass top reward row missing its box frame); loading fixes still open (8 sequential game-pass checks on join, LoadData after UI build, +3 s splash, full state re-sent every 5 s → phase 5) — see .superpowers/sdd/2026-10-25-economy-overhaul/task-loading-report.md.
- Rojo is NOT running; start it (rojo serve in the main checkout) before any Studio playtest. Leaderboard playtest checklist is in the ledger.
