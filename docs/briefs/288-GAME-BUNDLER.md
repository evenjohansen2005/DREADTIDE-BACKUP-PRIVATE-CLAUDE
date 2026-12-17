# 288-GAME-BUNDLER: build the DREADTIDE bundler now (P4 of brief 281, in parallel with P2)

Written 2026-12-17 by the planner (Opus 5.5). Read `docs/briefs/COMMON.md` first (hard rules), then `docs/briefs/281-ONE-GAME.md` (the whole plan; you do its P4 tool, early) and `docs/redesign/v3/fxkit/game/AUDIT.md` (every page, its files, the lazy files, the pages that reach into the fight lab for art).

## His words (verbatim, OWNER-LOG)
- "Do you want to make a new artifact page with all the stuff, so its not filled up with old stuff like "reveal common", also like a page where its all ONE game, where its all in the "more button" stuff aswell?" (281)
- "When can I see the big page?" (288)

## Why now
The integrator is doing P2 (fight + fishing inside the shell) and will do P3 (data links). The bundler does not depend on them: it only crawls and copies. Build it now so the big page can go out the minute P3 is checked, and so the planner can show him a PREVIEW today.

## Build
1. `tools/game/ship.py` modelled on `tools/wb/ship.py` (read it and `tools/wb/` first; reuse its crawl), with its OWN build dir `/tmp/claude-0/s/856526756403/scratchpad/game-build/` and its OWN manifest `tools/game/live-manifest.json`. Commands: `prepare` (crawl + copy + checks + write `<scratchpad>/game-files.json` in the publish_files format: [{as, path}]) and `record <version>`.
2. The crawl: serve `docs/redesign/v3` (server on 8765 already runs; do not start or stop it) and open, with Playwright at 1280x720, EVERY game page with `?game=1`, and TAP through each page (dock, MORE, tabs, the main buttons: the chest claim in the fight via the c2 test hooks `?chest=2&c2auto=...`, the daily haul, a roll, the pass tabs, the store tabs) so that lazily loaded files (skill films, chest art, fishing art, sounds already in use) are requested. Record every request that hits 127.0.0.1; copy each file into the build keeping its path relative to `docs/redesign/v3` (so relative links keep working). Add files named in the source that only load later (grep for .png/.mp4/.js/.json strings in each page's js) if they exist on disk.
3. The entry `index.html` at the build root: opens the FIGHT with `?game=1` (fxkit/pages/fight/lab/slice2/index.html?chest=2&game=1). Until P2 lands the fight still has its old dock, so ALSO make `preview.html` that opens the ARMORY with `?game=1` (every shell page reachable from there).
4. Rules the bundle must keep: never include `slice2/defeat.js` / `defeat.css` from the source if `tools/wb/guard-laneJ.py` exists (run it on the build exactly as tools/wb/ship.py does), no test reports (`*.json` results of check scripts, `snd/run-sound.json`), no `.bak` files, no `shots/` folders, no files over 32 MiB, at most 256 files per publish call (if more, split game-files.json into parts).
5. Verify: serve the BUILD dir on port 8771 (`python3 -m http.server 8771 --bind 127.0.0.1` from the build dir, in the background; stop it when done by its PID) and run the integrator's robot idea against it: every dock tab and MORE tile from 3 pages, the chest claim, the daily haul: 0 failed requests (no 404), 0 page errors. Report the file count and total size.
6. Write `tools/game/README.md`: how to run prepare/record, what the crawl taps.

## Rules
- Do NOT edit any page or shared file (the integrator and other helpers are working in them). Only create files under `tools/game/` and the scratchpad build dir.
- Do not publish anything; the planner publishes.
- Run `python3 tools/briefs/banned.py` on your README.
- Final reply, 8 lines max: weak points first (anything the crawl may miss), file count + size, the robot result, the paths.
