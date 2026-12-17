# Brief: visual upgrade pass (for a fresh session, written 2026-11-09)

You are picking up the VISUALS of Pirate Incremental for a short session. The economy rewrite is paused and is not your job.
You find your own task: audit first, propose on an Artifact page, let the owner pick, then build. Read this whole file before acting.

## 1. The game and the owner
- Pirate Incremental: a 2D, UI-only, One Piece-inspired idle/incremental Roblox game (place 82999515735891, ScreenGui
  `PirateOdysseyUI`). Player-facing name is "Pirate Incremental" (never "Pirate Odyssey").
- Repo: `C:\Users\silje\Ny mappe`. Rojo syncs `src/` into Studio. Studio is driven over MCP (`tools/run.sh`, Roblox_Studio MCP tools).
- The owner wants: blunt critique (nothing existing is sacred), direct questions answered first, everything explained in CHAT
  (they never open .md files), real results not "feel", and cost/time estimates before work starts. They are very
  usage-sensitive: keep it lean, say what each step costs, stop when asked.
- Art rule (owner, firm): mockups and assets use the game's REAL art (captured from Studio) and Roblox 3D renders
  (`generate_mesh` rendered in a playtest ViewportFrame). Never hand-drawn SVG shapes or icons ("kid drawings" get rejected).
  Watch colour clashes (e.g. a red fruit on a purple Epic backdrop).
- AI background photos: the owner generates them; you only write prompts. Rules in `docs/redesign/photo-prompts.md` and
  `docs/redesign/art-audit.md`. Never One Piece landmarks, flags (Straw Hat Jolly Roger), names or likenesses.

## 2. Read first (in this order)
1. `CLAUDE.md`: layout, tools, workflow, Rojo command.
2. `docs/STATUS.md` section 4, items 7-10: the design system, mockups v1/v2 and the Roblox rebuild (every page was rebuilt
   to its mockup on 2026-10-25). Section 5: open visual issues. Section 7: **Studio capture facts** (read them, or renders come out white).
3. `docs/game-bible/10-visual-design.md`: the visual design system (colour, type, shape, components, motion, progress).
4. `docs/redesign/backlog.md`: what to replace or create next, ordered by first-hour impact.
5. `docs/redesign/art-audit.md`: every background image judged; missing art; IP problems in current images.
6. `docs/redesign/boards/*.dc.html`: the mockup boards per page (the visual target). The same mockups live on the owner's
   private Artifact canvas https://claude.ai/artifact/AAQwcj4BZVWfrUXGPTBRgf (read it with the Artifact tool, action "read").
7. `docs/page-plan.md`: page-by-page notes from the first playtest (some already fixed by the rebuild).
8. Screenshots of the current rebuilt game: `docs/screenshots/rebuild/` (pages2/, pages3/). Research from other games:
   `docs/screenshots/` (Blox Fruits stills, youtube/, tiktok/).
9. `docs/superpowers/STATE.md` "Latest": what the economy rewrite already changed and what it will still change on pages.

## 3. The client code you will work in (`src/StarterPlayer/StarterPlayerScripts/Client/`)
- Shell and kit: `UIMain.client.lua` (builds the shell), `Chrome.lua` (backdrop photos, header, bottom nav), `Kit.lua`
  (primitives: outlined text, 3D buttons, pills, cards, keycaps, `Kit.canvas` 1280x720 design-space scaling),
  `UIComponents.lua` (older shared components, `skinPage`, rarity shimmer), `Navigation.lua`, `Animations.lua`, `CombatFX.lua`, `SFX.lua`.
- Theme and assets: `src/ReplicatedStorage/Shared/Theme.lua` (palette, `TYPE_SCALE`, fonts, `PAGE_ACCENT`), `Assets.lua` (image ids).
- One view per page (visuals) plus `Pages/Page*.lua` (data and refresh signatures): Home (`Pages/PageHome.lua`), Fight
  (`CombatView`, `SeaChart`, `PageFight`), Rerolls (`RerollsView`, `RollReveal`, `RevealStage`, `ChooseSlot`, `BuildReveal`),
  Train, Upgrades, Jobs, Fishing, Crew, Daily, Battle Pass (`BattlePassView`), Dungeon, Skills, Gear (`GearView`), Gear shop
  (`ShopView`), Premium store (`RobuxView`), Leaderboard (`LeaderboardView`), Rebirth (`RebirthView`, `RebirthCinematic`),
  Settings (`SettingsView`), More (`MoreDrawer`), Intro (`IntroSplash`), Welcome back (`WelcomeBack`), Tutorial, Tips.
- Refresh drivers: `StateWatcher.lua`, `LiveUpdaters.lua`, `TickLoop.lua`. A page rebuilds when its signature changes:
  keep signatures small, or the page rebuilds constantly (the Leaderboard did, every 5 s, until ff93db4).

## 4. Known visual problems (start of your audit, not the whole of it)
- **Battle Pass:** the top reward row (the top reward of every tier) has no box/frame around the reward (owner, 2026-10-26).
- Text too small on many pages (11-12 px hard-coded; `Theme.TYPE_SCALE` exists, 14 px minimum was the goal). Phones are most players.
- "Icons" are partly Unicode shapes; an icon set from renders exists in `docs/redesign/art/f_Icon*.png` / DesignAssets.
- Backgrounds: 4:3 art stretched on 16:9; IP flags baked into some photos; see the art audit (several were replaced in photo round 1).
- Roblox's player list (CoreGui) covers page content on PC (owner decision pending: hide it or replace with a players panel).
- After a rebirth, the Fight page still says "first clear" for stages that now pay the repeat reward (server changed in d040de3).
- New Leaderboard "Refreshes in m:ss" label (ff93db4) was never seen in Studio: check it.
- Phone layouts were never designed (backlog item 15).

## 5. Your task: find it yourself, in this order
1. **Audit (read-only).** Start Rojo, open a playtest, visit EVERY page and sub-tab (hotkeys 1-0/Q/E/F/G/B/L/X switch pages;
   `user_keyboard_input` / `user_mouse_input` with datamodel Client drive the UI; `screen_capture` to screenshot;
   `get_console_output` for errors). For each page check: matches its mockup board? text readable at phone size? missing
   frames, overlaps, clipping, misaligned rows, wrong colours, placeholder art, broken empty/locked/maxed states, console errors.
   Also try a phone-sized view if the MCP allows a resize; otherwise judge from the 1280x720 layout.
2. **Rank** what you found by impact on a NEW player's first session (first impression, Rerolls = the "dopamine cliff",
   Fight, Home), then by effort.
3. **Artifact page for the owner** (required; the owner reads this instead of files). Before writing it, load the
   `artifact-design` skill (or run the Artifact quickstart). The page shows, per finding: the real screenshot, what is
   wrong in one plain sentence, the proposed fix, the size (small/medium/large) and a rough cost. Group into "quick fixes"
   and "bigger upgrades". Use real screenshots and real game art only. End with your recommended first batch.
4. **Stop and ask** the owner which batch to build, with a time and usage estimate. Build nothing big before they pick.
5. **Build** the chosen batch. Then screenshot each changed page before/after and update the Artifact page with the result.

## 6. Hard rules
- **The owner's real save:** playtests in Studio load the owner's large late-game save. In a playtest, only LOOK and
  navigate: never press roll, rebirth, buy, spend, claim, sell, store/swap or any action that changes their save. Tests and
  scripts never read or write their save.
- **Branch:** create `visuals` from `economy-overhaul` (`git checkout -b visuals economy-overhaul`) and commit there. Never
  commit on master, never merge, never push. Commit after each finished fix with what changed and what was not verified.
- **Rojo:** must run for Studio to see file changes: from the repo root, `C:\Users\silje\Tools\rojo\rojo.exe serve default.project.json`
  in the background; the owner may have to click Connect in Studio's Rojo plugin. Never create temp files under `src/` (Rojo crashes).
- **Don't touch economy numbers or formulas** (server code, `Data/`, `Shared/Economy.lua`, `Shared/Rewards.lua`). Phase 5 will
  soon add these UI pieces, so don't build them, but you may leave room in layouts: per-item odds before paid rolls
  (Rerolls), a Determination chip (Fight), a record bar and rebirth reward screen (Rebirth/Fight), the skip button below the record.
- **Tests stay green:** run `bash tools/tests/run-lune.sh --changed` after client changes that touch shared modules, and the
  full suite before your final commit (about 15 min; everything must PASS, timestep is a pinned XFAIL).
- **Studio capture facts:** if Studio is minimized, 3D/ViewportFrame captures are pure white; Edit-mode ViewportFrames never
  render (render in a playtest Client); generated meshes face -Z (render at yaw about 205). Image upload: serve files with
  `python -m http.server 8765` and call MCP `upload_image` with `http://localhost:8765/<file>`.
- **No live publishing.** Never sign in to anything. Ask before anything outward-facing.

## 7. When you finish (or the owner stops you)
- Commit on `visuals`. Add a short "Visuals pass (date)" entry to `docs/STATUS.md` section 4 and a line to
  `docs/superpowers/STATE.md` "Latest": what changed, what's left, the Artifact URL.
- Tell the owner in chat: what changed, what is not verified, what's next.
