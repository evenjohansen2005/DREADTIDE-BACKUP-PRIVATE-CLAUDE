# Game bible 5: roadmap

Built from `01-flows.md` (how it works), `02-flaws.md` (what's wrong) and `04-pieces.md` (what we have).
The order follows dependencies: each phase produces something the next phase needs. Phases are not dated; each ends with a checkpoint where you decide before we move on.

## Why this order
- **Numbers before UI,** because the UI displays numbers. Redesigning pages around quadrillions we're about to delete is wasted work.
- **Combat feel before navigation,** because navigation exists to serve the main loop, and we don't know the loop's shape until combat and gacha are decided.
- **Safety and measurement first,** because every later phase needs undo, test tools and data.
- **Art and VFX last per system,** because effects decorate a system that must already work.

---

## Phase 0: Foundation (runs alongside Phase 1)
**Goal:** safe to change anything, able to test combat in seconds.
1. Fix the exploits: upgrade categories (flaws 1-3), client-callable helpers (5), CompleteTutorial (4), purchase IDs and save-before-grant (6).
2. Set up Rojo, so files are the source of truth (you install it; I configure).
3. Turn the combat sim into a reusable tool: any build against any stage, win rate and turns.

**Checkpoint:** exploits closed and verified in Studio, sim tool documented.

*Moved out of Phase 0:* wiring analytics (flaw 41) now happens in Phase 6, on the rebuilt onboarding and economy. Instrumenting systems we're about to replace measures nothing, and there are no players yet. The save-key bump (the wipe) also stays at relaunch.

## Side-test: one VFX prototype (any time)
One fruit ability built with the reference image → Blender → Studio workflow from the research, shown in a playtest. It's cheap, and it checks whether Phase 5 is realistic before we plan around it.

## Phase 1: Decide the game, starting with combat (together)
**Goal:** a short design spec we both agree on.
0. **Combat design review first** (`06-combat-review.md`): every boss, enemy pattern, mechanic, status and the 308 skills. For each: what the mechanic is, what choice it asks of the player, what's broken, and a proposal. Values are ignored here; they get regenerated in Phase 2.
1. Answer the direction decisions (`03-direction.md`): idle vs build-and-fight, spin vs collect, how hard fights are, monetization rules.
2. Write the **pacing targets** table: first 10 seconds, first 10 minutes, first session, day 1, day 7, first rebirth. These become the simulator's pass/fail tests.
3. Pick what each system is *for* (one sentence each: "Fishing is the active side-income and the source of rare fruit"). Systems without a purpose get merged or cut.
4. Decide the fate of the dead pieces: Achievements and Events pages (revive or remove), Hub/Story pages (delete), Elbaf dungeon (keep for arc 19).

**Checkpoint:** one-page spec signed off by you.

## Phase 2: Rebuild the numbers
**Goal:** every reward, cost and enemy stat from one set of curves, proven by the simulator.
1. One value curve per arc for all income and costs (flaws 7-13, 19-20).
2. Power layers so gacha stays meaningful (flaw 17), caps respected (flaw 16).
3. Enemy stats re-derived so fights hit the turn targets; first fight winnable (flaw 23).
4. Rebirth cost and reward on the same curve (flaw 14). Bounty given a use (flaw 15).
5. Simulator runs all player types through the pacing targets until they pass.

**Checkpoint:** simulator report: time to each milestone per player type, every target green.

## Phase 3: The core experience
**Goal:** the first 10 minutes and the fight are fun on their own.
1. New onboarding: first fight in seconds, first Devil Fruit in about 2 minutes, crew member at the first boss (per spec).
2. Fight screen redesign: skill cards, enemy intent, damage numbers, auto for repeats.
3. Gacha model from Phase 1 (collect/duplicates or improved spin), roll reveal.
4. Fix dead features that belong here: Cook boost (24), auto-fish drift (25), crew gear pool (26).

**Checkpoint:** you play the first 15 minutes on a fresh save and it feels right.

## Phase 4: Navigation and UI
**Goal:** every page readable, on-theme, and easy to find.
1. Global fixes: button text (38), type scale, One Piece theme.
2. Navigation decided with the loop known (see "Navigation" below).
3. Page-by-page pass from `../page-plan.md`, redone against the bible.
4. Revive or remove Achievements/Events per Phase 1.

**Checkpoint:** every page screenshotted and reviewed.

## Phase 5: 3D, VFX and animation
**Goal:** the moments players clip and share.
In order: Fight stage (rigs, attack animations, ability VFX), gacha reveal (3D fruit, rarity bursts), rebirth cinematic, Home ship. Uses the reference-image to Blender to Studio workflow from the research.

**Checkpoint:** one ability per fruit tier looks good in-game.

## Phase 6: Relaunch and learn
0. Wire up the existing analytics module (flaw 41) on the new onboarding funnel, economy and fights, and check events arrive before launch.
1. Save wipe (v2), Season 2, codes refreshed (flaws 36-37).
2. Watch the funnel: where do new players stop?
3. Fix the biggest drop-off, repeat.
4. First content update: Elbaf (arc 19), its dungeon already exists in data.

---

## Navigation: what I got wrong, and the better answer

I proposed collapsing 18 pages into 5 tabs. You're right that this would hurt.
- **Sub-tabs hide things.** "Where's fishing?" becomes a memory test: tab, then sub-tab, then section.
- **Your model is a proven pattern:** a Home hub that tells you what to do next, a few primary tabs for the things you do every minute, and a More drawer for everything else. Most successful mobile and Roblox games use it.
- **Your Home reminders and badges** solve "where do I go now" better than any tab layout does.

So the plan is to **keep your model and fix what's inside it**:
1. **Primary tabs should be the things players touch every few minutes.** Today that's Home, Fight, Jobs, Rerolls, Train. Jobs and Train are "set and forget" (jobs run automatically; you pick a training type once), so they cost two of the most valuable slots. Upgrades, which players use constantly, sits in More. The right set depends on Phase 1. If the loop is fight, get stronger, fight, it's probably Home, Fight, Rerolls, Upgrades, More.
2. **Home does more of the work.** Make the hero card smaller; show more reminders (crew returned, job tier unlocked, upgrade affordable, dungeon record, event live); make the "set and forget" systems visible as small status lines on Home (training type and level, active job, auto-fish) so players don't have to visit those pages.
3. **More stays flat and grouped,** no sub-tabs. Groups named by what players want: Rewards, Get Stronger, Activities, Other.
4. **Badges on everything actionable,** not just 3 pages, and the More dot says which group needs you.
5. **No layout change until Phase 4,** when the loop is settled.

What players think will come from the analytics funnel after relaunch, not from us guessing.
