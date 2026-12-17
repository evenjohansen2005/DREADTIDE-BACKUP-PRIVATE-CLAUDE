# 18. Versions, branches, and what has changed since the original game

Sources: `git log`, `git branch`, `docs/STATUS.md`, `docs/superpowers/STATE.md`, `tools/sim/designs/week.json`, and the per-system "changes since ORIG" notes in the other files. Written 2026-12-08.

## 18.1 The two states this knowledge base describes
- **ORIG** = commit `a089921`: "my previous game" as the owner built it about a year ago. 78 scripts, 50,234 lines.
- **NOW** = `src/` on branch `p5-power` (HEAD `4838e12`, 2026-12-06). 109 scripts, 39,719 lines. 189 commits after ORIG: 62 on 2026-10-24, 104 on 2026-10-25, 19 on 2026-10-26, 1 on 2026-11-09, 3 on 2026-12-06.
- Across `src/`: 89 files changed, 18,713 lines added, 29,233 removed. Server, data and shared code: 37 files, +2,691 / -2,029. **So most of the change is the client (the pages were rebuilt); the game's rules and content are close to the original.**
- The place that players could open is whatever the owner last published from Studio; nothing here publishes. Saves will be wiped at relaunch (owner-approved; the DataStore key moves from `PirateOdyssey_v1` to `_v2` then).

## 18.2 Branches
| Branch | Head | Date | What it is |
|---|---|---|---|
| `master` | c4401e3 | 2026-10-25 | visual pass 1, exploit fixes, Rojo, the rebuilt pages; the owner merges here |
| `visuals` | b7076d1 | 2026-11-09 | visuals pass 2: fight K.O. ending, crit punch, roll charge, page entrance |
| `economy-overhaul` | 46b7366 | 2026-11-09 | the economy work, phases 1-4 and the start of 5 |
| `economy-phase3`, `economy-phase4` | | 2026-10-25 | phase snapshots (item-power measurer; simulator runner) |
| `p5-fix` | d040de3 | 2026-10-26 | server decides first clears (once per save); server gate for the New World |
| `p5-model` | 2cc4471 | 2026-10-26 | paper model: rebirth keeps training in the week design |
| `p5-sim` | 188f4f6 | 2026-10-26 | simulator speed-up, `--knobs` for design files |
| `p5-power` (current) | 4838e12 | 2026-12-06 | task 5.2a: caps, defense formula, enemy anti-dodge, heals |
Nothing is merged to `master` by me; the owner merges. Uncommitted right now: `docs/STATUS.md`, `docs/game/` (this knowledge base), `docs/redesign/v3/` (the December design tests), simulator outputs.

## 18.3 What changed since ORIG, by system
- **Security and correctness (October 2026, "Phase 0" and after; all with tests in `tools/tests/`)**: upgrade-category exploit closed; skill-ownership exploit closed (`canUseSkillDef`); `CompleteTutorial` checks its four flags; purchase receipts recorded before they are granted; **the save-wiping load bug fixed** (a failed load now kicks instead of writing a fresh save); Cleanse works; bloodline passives work; duplicate skill names made unique; the Cook's XP boost works; daily challenges reset at UTC midnight.
- **Server structure**: `ServerMain` split (ServerTick, Clock, Rng, Rewards as the one place that pays Beli, gems, Bounty, rolls and credits); `Shared/Economy.lua` holds the knobs. Details: `12-server.md`.
- **Combat (5.2a, 2026-12-06)**: one cap rule (crit 65%, dodge 55%, defense 75%) applied to stored stats so pages match fights; the player's defense is `def / (def + 100)`; **dodge is lowered by the ENEMY's anti-dodge** (ORIG used the player's own, so the enemy stat did nothing); heals go up to the fight's real max HP. Not yet verified in Studio (Lune tests only). Details: `06-combat.md` 6.11.
- **First clears**: paid once per save, decided by the server (`Story.BestStageEver`).
- **Client**: rebuilt page by page from the redesign mockups (`15-pages-now.md`); new palette, three accent families, Luckiest Guy titles, photo backdrops, 3D icons and buttons; the Sea Chart; the new fight screen with enemy intent and role bands; the tiered roll reveal and "Where does it go?"; Welcome back. Achievements and Events pages hidden ("coming soon") while the server still grants them. The after-fight screens and most celebration moments are still the original drawing.
- **Content (the data tables)**: almost unchanged. Stage, skill, pool and progression numbers are the original's, apart from the fixes above.
- **Tools that did not exist**: Rojo sync, the Studio MCP runner, the combat simulator, the paper model and sweep (`tools/sim/`), data extraction to CSV, the test suite.

## 18.4 The economy plan (in progress, owner gates it)
The diagnosis (STATUS "Key facts", measured with the real engine): about 3 in 4 new players lose fight 1; income compounds (jobs x1.42 per boss, fishing x2 per boss) while power is one additive pile, which ends in quadrillions of Beli; Beli upgrades are worth about x36 damage against about x2.2 from the whole rolled build; arcs 1 to 5 had no working boss mechanics.
The owner's decisions for the rewrite (`docs/superpowers/STATE.md`; "PROVISIONAL" there means not yet confirmed by him):
- **The game holds about one week of content.** Focus on day 1 and days 1 to 7.
- Rebirth keeps training, upgrades, Haki and Physical; resets Beli and story; gives x1.3, 20 rolls, and points only from new best-ever records; the gate is a few new records since the last rebirth. The New World opens after 3 rebirths.
- Stages below your record can be skipped with enough power. First clears pay once per save.
- Online pays the full job rate (no AFK detection). Offline free stays 50% (caps 4 / 8 / 12 hours by VIP tier are provisional).
- An active player earns about 2.75x an idle one per hour: "reward active, don't gut idle".
- Power is to become **Build x Training x Legacy** (task 5.2b, next), so the rolled build matters as much as upgrades.
- Gems stop buying Robux gamepasses (they buy rolls and cosmetics).
**The owner's one-week design file** (`tools/sim/designs/week.json`, 36 knobs): rebirth multiplier 1.3, keep training, offline rates 0.5 / 0.6 / 0.75 with caps 4 / 8 / 12 h; the longest wall allowed per arc band (arcs 1-3: 5 minutes; 4-9: 20 minutes; 10-13: one session; 14-18: half a day); four player types (casual 0.5 h a day, regular 1.25 h + 0.25 h AFK, active 3 h, idler 1 h + 10 h AFK); targets such as arc 3 within the first session for everyone, the first rebirth on day 1-2 for a regular player (3-4 for a casual one), arc 13 around day 4 (regular), 2 (active), 12 (casual).
State: phases 1 to 4 done (foundations, paper model, item-power measurer, simulator; suite passing), phase 5 started: 5.0 paper checks, 5.1 Rewards choke point, 5.2a done; next 5.2b, then combat on paper (rules 2.0 + elements + the final skill set), a new-engine slice on arcs 1-3, and the rest of the economy tasks. A 37-item defect list lives in the git-ignored ledger `.superpowers/sdd/2026-10-25-economy-overhaul/progress.md`.

## 18.5 Standing owner decisions that shape everything (from `docs/game-bible/07-decisions.md` and STATUS)
- A **fighting game** where you sail an adventure, build your fighter, and idle systems make you stronger (later: 1v1 PvP, team fights, server boss events).
- **No 3D world**: UI only, but advanced UI that feels 3D. **Fight and gacha are the most advanced systems.**
- Rolling stays spin-and-replace with stash slots; after a roll the player chooses the slot.
- Content is open to redesign (fruits, styles, weapons, skills, names, effects); content design before art.
- Combat rules 2.0 approved; combat should become "Pokemon-advanced" (2026-12-06).
- **Build for change** (2026-12-06): rules read knobs and rarity, never a named item, skill or boss.
- December 2026: design is stopped until this knowledge base is complete; the Rolls page is "the dopamine core"; a player with a Mythical must feel they hold THE devil fruit from One Piece.

## 18.6 What a rework would throw away (so it is said plainly)
- The tuned stage numbers (93 stages) and move numbers (308) if combat rules change.
- The simulator's fitted fight model (`tools/sim/fightmodel.lua`: phase-3 coefficients, refit planned for phase 6).
- The October page rebuilds, where a page is redesigned again (the owner has already said they are "not high-tech").
- All saves (already approved).
