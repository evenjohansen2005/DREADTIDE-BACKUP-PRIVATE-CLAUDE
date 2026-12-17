**HANDOFF 2026-12-17: the entry point is `docs/HANDOFF-2026-12-17.md` (read it first, in full, then its section 13 THE LEARNING LOOP). It replaces docs/HANDOVER.md as the start.**

# Pirate Incremental

**WHAT THE GAME IS NOW (2026-12-16, owner entry 167): read `docs/GAME-REFERENCE.md` first. It is the authoritative current-game reference; the knowledge map is `docs/atlas/README.md`. Where this file disagrees with it (the "idle/incremental" line, the src/ Rojo workflow, the Blender swordsman as the bar), this file describes the OLD project: the game now is the web prototype in `docs/redesign/v3/` (owner entries 32, 110, 119).**

**THE BAR (owner, 2026-12-13; full text and THE WOW GATE in `docs/NORTH-STAR.md`, read it before ANY visual work):** this is a UI-only game, a bet against Roblox itself, so it must be EXTRAVAGANT, IMMERSIVE, SUPER TECHNICAL, FEEL LIKE A MOVIE, with SPECIAL EFFECTS TO THE FOURTH DIMENSION, and amaze INSTANTLY. Tidy and correct is failure. Rewards follow `docs/DOPAMINE.md` (surprise and anticipation, not predictable payouts). Decisions in force: `docs/DECISIONS.md`.

**Project skills (2026-12-15): `.claude/skills/ship-fight-workbench` (publish the workbench in one pass) and `.claude/skills/pirate-art-toolchain` (which tool makes which art). Use them.**

**FIRST read `docs/HANDOVER.md` (2026-12-15: rules, state, publish recipe, method) and `docs/HANDOVER-TECH.md`, then `docs/LESSONS.md`, then `docs/DISLIKES.md` (everything he rejected, in his words) , `docs/SELF-QUIZ.md` (what he may ask, answered with entry numbers) and, before any brief, `docs/SHELF.md` (everything already made); added 2026-12-15 by Opus 5.5. Start every session, and continue after every compaction, by reading `docs/NOW.md`** (one page: where we are, what waits on the owner, the read order). Then `docs/STATUS.md` for the history.

**REVEALS (added 2026-12-15 by Opus 5.5, owner entry 165): before ANY reveal, chest, roll, loot or "you got" moment, read `docs/REVEAL-BIBLE.md` (the brain, timing, value legibility, cinema, escalation, his verdicts) and paste `docs/briefs/ART-DIRECTION.md` + `docs/briefs/HIS-TASTE.md` into every visual brief.**

## Logging rules (owner, 2026-12-13: "PROPERLY log everything, literally everything ... don't half-ass it"). The chat compacts at 500k tokens; a summary is not a log.
1. **His words first.** Every message from the owner is copied VERBATIM into `docs/OWNER-LOG.md` before the answer is written, with "Reading:" (my interpretation, labelled as mine) and later "Done:".
2. **Log when it happens, not at the end of the turn**: a verdict, a decision, a published version id, a file made, a check's numbers, a mistake and its cause. Work log for pages: `docs/redesign/v3/NOTES.md`; for figures: `docs/blender/`; reviews and research: `docs/reviews/`, `docs/research/` (each with what was looked at and how to repeat it).
3. **`docs/NOW.md` is rewritten at every finished step** (state, what waits on him, next step). It is the first file read after a compaction, so it must never be stale.
4. **A to-do list in a summary is not evidence.** Before building anything, check what already exists (NOTES "READ THIS FIRST", the board list, `docs/NOW.md`). He was angry when a page was rebuilt after a compaction.
5. **What was told to him in chat is logged too** (long answers, brainstorms, questions asked and not yet answered), because he never opens files and the chat is what gets compacted.
6. **The cloud container is thrown away**: after a round of work, send him a zip of what changed and name it in `docs/NOW.md`.
7. Dates come from the machine (`date`), never from memory.

A 2D, UI-only, One Piece–inspired idle/incremental Roblox game (place 82999515735891, ScreenGui `PirateOdysseyUI`).
`src/` holds every script in the place, using Rojo naming (`.server.lua`, `.client.lua`, `.lua`, `init*.lua` for scripts with script children).
**The files are the source of truth (Rojo, connected 2026-10-24).** Edit files in `src/`; Rojo pushes them into Studio within seconds. Rojo must be running: `C:\Users\silje\Tools\rojo\rojo.exe serve default.project.json` (from the repo root, in the background), and the owner clicks Connect in Studio's Rojo plugin if it disconnected. Check sync anytime: `bash tools/run.sh execute_luau verify-sync.lua > sizes.txt && node tools/verify-sync.js sizes.txt`.

**Before ANY model is made in Blender: read every file in `docs/blender/` (start with `00-READ-ALL-FIRST.md`).** The owner asked for this rulebook on 2026-12-13; it holds his verdicts, the pipeline with its gates, the reference rule and the lessons. Update it as you learn. Where the crew work stands and the next step: `docs/blender/10-state.md`. Parked ideas to remind the owner of: `docs/PARKED.md`. The accepted swordsman is THE BAR: a new figure is polished in private beside him (the parity gate in `03-pipeline.md`, the recipes in `09-craft.md`) and shown once.

## Layout
- `src/StarterPlayer/StarterPlayerScripts/Client/` UI: `UIMain` builds the shell, `Pages/` one module per page, `StateWatcher`/`LiveUpdaters`/`TickLoop` drive refreshes
- `src/ReplicatedStorage/Data/` game data tables (Skills, StoryArcs, Pools, Progression, Crew, Monetization)
- `src/ReplicatedStorage/Shared/` Theme, Utils, GameConstants
- `src/ServerScriptService/Server/` ServerMain, DataService, ActionRouter + `Actions/` (one module per player action)
- `src/ServerStorage/CombatResolver.lua` fight resolution
- `docs/` page-by-page improvement notes, research and playtest screenshots

## Tools (`tools/`, need Roblox Studio open with Assistant > MCP Servers on)
- `tools/run.sh <tool> <file.lua|args.json> [Edit|Server|Client]` calls one Studio MCP tool; `.lua` runs as `execute_luau`. Exit code 1 on any failure. Edit mode caches required modules until Studio restarts, so test changed modules during a playtest with `Server`.
- `tools/export.sh [outdir] [name-glob]` re-exports scripts from Studio (all: about 6 min), size-checked per file.
- `tools/apply-edits.js <spec.js>` applies string edits to `src/` (each must match exactly once) and writes `tools/edits/*.json` for `run.sh multi_edit`.
- `tools/sim/combat.lua` simulates any build vs any stage with the real combat code.
- `tools/analysis/*.js` summarise the data CSVs (bosses, skills); `tools/extract/extract.js` regenerates the CSVs from `src/`.
- `tools/tests/*.lua` self-checks for fixes.

## Workflow for every change
1. Commit or confirm a clean `git status` first, so there's a fallback.
2. Edit files in `src/` (Rojo syncs them); `git diff` shows exactly what changed. Test changed modules in a playtest (`run.sh ... Server`), since Edit mode caches modules.
3. Playtest through the MCP and screenshot before and after (hotkeys 1-0/Q/E/F/G/B/L/X switch pages).
4. Commit with what changed and what was not verified.

## How the owner wants to work
- Be blunt about what is wrong. Nothing existing is sacred; everything can be changed or removed.
- Answer direct questions fully before continuing work, and say plainly what is being worked on.
- Don't propose redesigns of systems that haven't been read and understood yet.
- Build for change. The game is years old and unfinished: skills, fruits, bosses, pages and even combat rules may be replaced. Rules read knobs (`Shared/Economy.lua`) and an item's rarity, never a named item, skill or boss; tests find content by its role. Say plainly what a rework would throw away (tuned numbers, the simulator's fitted fight model).

## Rules added 2026-12-15 09:08 UTC (owner entry 105; these override older text)
- **NO PHONE WORK.** No 844x390 runs, no phone pictures, no phone layout, until he says the project is complete enough. Desk 1280x720 only.
- **Helpers are Opus 5.5 at medium effort only** (Agent model "opus", effort "medium"). No forks of the main session, no workflows of dozens. Briefs must be complete enough to repeat the work from the file alone.
- **ROLL is not on the fight page.** It is its own page, later.
- After his verdict on a page, WAIT for his word (he said: plan, then "EXECUTE") before building.
- Read `docs/LESSONS.md` after every compaction, before any brief is written.
- (2026-12-15 12:02 UTC, entry 113) **Do not raise Roblox porting** until he does: the web version is perfected first, the port comes later and may take days. **No boss art by image tools**: the Harbour Warden is fine as the first boss. Sounds (ElevenLabs) are wanted at a high level with a volume plan; only he judges sound.
