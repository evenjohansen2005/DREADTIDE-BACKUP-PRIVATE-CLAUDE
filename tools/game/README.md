# tools/game: the DREADTIDE game bundler (brief 288, P4 of brief 281)

Written 2026-12-17 by the bundler helper (Opus 5.5). It builds the ONE GAME artifact from `docs/redesign/v3` and checks the build. It publishes nothing: the planner publishes.

## Files
| file | what it does |
|---|---|
| `ship.py` | `prepare`: crawl, copy, add named files, lane J guard, entries, rules, diff, parts, verify. `verify`: the robot on the build only. `record`: update the manifest after a publish. |
| `crawl.js` | opens every game page on the SOURCE server (8765) and taps through it; lists every file each page asked for |
| `robot.js` | checks the BUILD served on 8771: entries, every dock tab and MORE tile from three pages, the chest claim, the daily haul |
| `live-manifest.json` | sha256 per served path of the LIVE game artifact (made by the first `record`; until then everything counts as new) |

## How to run (from the repo root, server 8765 up)
```
python3 tools/game/ship.py prepare               # about 10 minutes: crawl (~5), build, robot on the build (~4)
python3 tools/game/ship.py prepare --no-crawl    # rebuild from the last crawl (<scratchpad>/game-crawl.json)
python3 tools/game/ship.py verify                # the robot again, on the build as it is
python3 tools/game/ship.py record <version> [slug]   # after the LAST publish call: <version> = that call's version
```
Every step prints one line, `ok` or `FAIL`; the first FAIL stops it. Port 8771 is started for the robot and stopped again by its PID; 8765 is never touched.

Outputs in the scratch folder (`$DREADTIDE_SCRATCH`, default `<tmp>/dreadtide`, see `tools/root.py`):
- `game-build/`: the build. Paths are the paths under `docs/redesign/v3`, so every relative link works as on 8765.
- `game-build/index.html`: opens the FIGHT, `fxkit/pages/fight/lab/slice2/index.html?chest=2&game=1`.
- `game-build/preview.html`: opens the ARMORY, `fxkit/pages/armory/index.html?game=1` (every shell page is one tap away).
- `game-files.json`: part 1 for publish_files, `[{as, path}]`, index.html and preview.html first. `game-files-2.json` and on: the other parts.
  A part holds at most 256 files and 60 MiB (publish_files takes 256 files and 64 MiB a call).
- `game-ship.json`: slug, base_version, the part files, paths to remove (on live, not in the build), counts and bytes.
- `game-crawl.json` (what each page asked for), `game-named.json` (files added from names in the source), `game-robot.json` (the robot's steps and errors).

## Publishing (the planner)
1. New artifact: `publish_files` with the files of `game-files.json`, title "DREADTIDE". Then each further part with the slug and the version the last call returned.
2. `python3 tools/game/ship.py record <last version> <slug>`.
3. Later: `prepare` lists only what differs from live; send `remove` from `game-ship.json` with the first part.

## What the crawl taps
Each page in a fresh browser context at 1280x720 with `?game=1`:
- **every page**: the tap targets its own robot API lists (`test.rects()` of rolls, store, ranks, guild, pass, armory; `test.hits()` of crew; `test.zones()` of daily),
  and every visible DOM button (button, `.kbtn`, `[data-k]`, `[data-id]`, `[onclick]`, `[role=button]`, pointer cursor) that is on top at its centre;
  three rounds, so what appears after a tap is tapped next. A tap that leaves the page re-opens it. The shell's dock and MORE are left out here (`SHELL.test.noNav`).
- **fight** (`?chest=2&c2auto=700`): jump to wave 5, kill the boss (`SLICE.test.jump`, `bossKill`), the chest lands, CLAIM with a real click, EQUIP,
  then the defeat screen (`SLICE.test.pushed`), then its HUD buttons.
- **fishing** (`?full=1`): the start sign, one CAST, then BAG, LOG, QUESTS, BAIT, ROD, AUTO.
- **skills**: every skill selected once (`PAGE_SKILLS.test.select`), so every film and picture is asked for; then the four slot tabs.
- **daily**: the claim, the haul film to its end.
- armory, rolls (a roll of 1 and of 10), crew, pass (its three tabs), store, ranks, guild: the generic taps above.

After the copy, `ship.py` adds:
- files named in quotes in the copied scripts and styles (.png .jpg .webp .gif .mp4 .webm .mp3 .ogg .wav .woff2 .ttf .js .json .css), read against
  the file's own folder and the folders of the pages that loaded it, if they are on disk;
- the media files beside a crawled one with the same stem before its first `-` or `_` and the same type (`px-awake.webm` beside `px-anchor.webm`).

## Rules kept
- Lane J: `tools/wb/guard-laneJ.py` runs on the build exactly as `tools/wb/ship.py` runs it (through `<scratchpad>/game-guard/`, whose `wb` points at the build);
  the build must then hold the published v2 `defeat.js` (fd076f98) and `defeat.css` (51cb94c1); `slice2/dj-*.png` are dropped.
- Never in the build: `.bak` files, `shots/` folders, test reports (`snd/run-sound.json`, `lagtest-*`, `check*.json`, `*robot*.json`), notes and tools
  (`.md .txt .py .log`), anything over 32 MiB.

## Weak points (what it can miss)
- A file whose name is built at run time AND only asked for after a tap the crawl does not make (a rare chest type's art, a fishing catch tier the cast
  did not hit, a crew or skill state the taps do not reach). The robot only sees what IT taps, so it cannot prove the opposite.
- The pages are moving ground (P2 and P3 are being built): run `prepare` again right before each publish, never ship an old build.
- Requests to other hosts (web fonts) are listed by the crawl and the robot; an artifact cannot fetch them.
