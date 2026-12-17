# tools/: what each tool is for (index, brief 314-T, 2026-12-17)

**Run first, every session:** `bash tools/selftest.sh` (about 1 minute; `--quick` = no browser and no video render, 20 s). It prints OK / FAIL / SKIP per tool; the last line is the count. 2026-12-17 08:20 UTC: 35 OK, 0 FAIL with the page server up.
All commands run from the repo root. Paths come from `tools/root.py` / `tools/root.js`: ROOT = `$DREADTIDE_ROOT` or the repo root, SCRATCH = `$DREADTIDE_SCRATCH` or `<tmp>/dreadtide`. No tool may name `/home/user/Ny mappe` or an old session's scratchpad again (selftest checks this).
Page server for browser tools: `python3 -m http.server 8765 --bind 127.0.0.1` from `docs/redesign/v3`.
STATUS: **WORKS** = ran here today on a sample · **WORKS (safe mode)** = only its no-network / no-render mode ran · **UNTESTED** = not run today (reason given) · **OLD** = Roblox-era `src/` tools, kept, not used by the web game · **BROKEN** = does not run (why).

## The 10 a new session uses most
| tool | what / when | command | status |
|---|---|---|---|
| `selftest.sh` | which tools work, before anything else | `bash tools/selftest.sh [--quick]` | WORKS |
| `pixelgrid.py` | does a sprite sit on the game's 2-px grid? (PASS >= 80%) after ANY new art | `python3 tools/pixelgrid.py <png> x0 y0 x1 y1 [grid]` | WORKS |
| `vdiff/vdiff.mjs` | before/after screenshot of a page: % changed, the box, the zones, a diff picture. After every page or HUD edit | `node tools/vdiff/vdiff.mjs before.png after.png [diff.png] [--ignore x0,y0,x1,y1]` | WORKS (new) |
| `wb/ship.py` | prepare a FIGHT WORKBENCH publish (crawl, lane J guard, diff vs live, gpu cost); publishes nothing | `python3 tools/wb/ship.py prepare [page]` (8767 must serve `<SCRATCH>/wb`) | WORKS (prepare, 17 files ready) |
| `game/ship.py` | prepare the DREADTIDE game artifact (crawl 11 pages, build, robot on the build); publishes nothing | `python3 tools/game/ship.py prepare` (~10 min) | WORKS (prepare: 339 files, robot 0 fails) |
| `quotes/check.py` + `anyq.py` | every owner quote is verbatim before a file is shown or briefed | `python3 -I tools/quotes/check.py <file under docs/>` · `python3 -I tools/quotes/anyq.py <file> <from> <to>` | WORKS |
| `briefs/banned.py` | blocks his rejected ideas in a brief before it goes out | `python3 tools/briefs/banned.py <file>` | WORKS |
| `trailer/factory/render.py` | a video recipe (JSON) to a finished 1080x1920 mp4 + sheet | `python3 tools/trailer/factory/render.py recipe.json [--out DIR]` | WORKS (1-shot sample, no voice line) |
| `trailer/shots.py` | shot list of any video + HOOK CHECK (first shot over 1.5 s = slow) | `python3 tools/trailer/shots.py video.mp4 [--frames DIR] [--json f]` | WORKS (new) |
| `salience.py` + `motionlint.py` | where the eye goes first in a frame; cuts / stills / jumps in a frame dump | `python3 tools/salience.py frame.png` · `python3 tools/motionlint.py <frames_dir>` | WORKS |

## New from the GitHub scout (docs/research/2026-12-17-github-scout/SCOUT.md)
- **`vdiff/`** (odiff + pixelmatch, MIT/ISC; installed in `tools/vdiff/node_modules` with `npm i --ignore-scripts`, nothing global).
  `node tools/vdiff/vdiff.mjs before.png after.png diff.png` prints `% changed (engine, ms) | box | zones | diff`.
  `--ignore x0,y0,x1,y1` (repeatable) masks a live fight band; `--engine pixelmatch` if the odiff binary is missing. A fresh container: `cd tools/vdiff && npm i --ignore-scripts`.
  Test 2026-12-17: 310c-before vs 310c-after = 16.58% (odiff 0.7 s; pixelmatch agrees, 16.58%); same picture = 0%.
- **`pixelsnap.py`** (the idea of spritefusion-pixel-snapper, in Python: no Rust build needed; fractional cell sizes work, which the Rust tool cannot do).
  `python3 tools/pixelsnap.py in.png --pixel-size 2.74 --palette ref.png --out out.png` writes the sprite on the 2-px grid, `-art.png` (1 px per art px) and `-compare.png`.
  ALWAYS give `--pixel-size`; prefer `--palette <a crop of our real art>` (our colours). `--colors N` (median cut) loses small light areas (the captain's white shirt merged into skin).
  Test: our captain crop blurred by 1.37x (grid share 5%, 4,658 colours) -> 60x80 art px, 76 colours, mean colour error 9.0/255 with `--palette`; 10.8 with `--colors 32`.
- **`trailer/shots.py`** (PySceneDetect, BSD-3; `pip install --user scenedetect opencv-python-headless`, already in `~/.local` here).
  `python3 tools/trailer/shots.py video.mp4 --frames DIR` prints each shot, the average, the first shot and HOOK OK / HOOK SLOW; `DIR/sheet.png` shows one frame per shot.
  Exit 1 = hook slow. `--detector ffmpeg` works without the package but is COARSE (found 6 of 11 cuts on the reel).
  Test: crewfruit/reel.mp4 = 11 shots, average 3.41 s, first shot 4.97 s (2nd longest) -> HOOK SLOW.

## Every tool and folder
### Paths and checks
| tool | what / when | command | status |
|---|---|---|---|
| `root.py`, `root.js` | ROOT and SCRATCH for every tool | `python3 tools/root.py` | WORKS |
| `selftest.sh` | see above | | WORKS |
| `session-context.sh` | printed at session start by the owner's SessionStart hook (NORTH-STAR etc.) | `sh tools/session-context.sh` | UNTESTED (hook, not run here) |
| `briefs/` | `banned.py` + `banned.json`: his rejected ideas | see top 10 | WORKS |
| `quotes/` | `check.py`, `anyq.py`, `selfquiz-check.py` (the self-quiz answers vs OWNER-LOG) | `python3 -I tools/quotes/selfquiz-check.py docs/OWNER-LOG.md` | WORKS |

### Pictures and pixel art
| tool | what / when | command | status |
|---|---|---|---|
| `pixelgrid.py` | grid share of a crop | see top 10 | WORKS |
| `pixlint.py` | one sprite as a pixel artist checks it (outline, colours, clusters) | `python3 tools/pixlint.py <png> [--crop x0 y0 x1 y1]` | WORKS |
| `pixelsnap.py` | repair off-grid art onto the grid | see above | WORKS (new) |
| `salience.py` | eye-first map of a 1280x720 frame, per HUD region | `python3 tools/salience.py frame.png [--out heat.png]` | WORKS |
| `motionlint.py` | frame dump (`*-<ms>ms.png`): cuts, stills, jumps | `python3 tools/motionlint.py <dir>` | WORKS |
| `vdiff/` | page before/after diff | see above | WORKS (new) |
| `md2html.py` | markdown to a readable HTML page (for the owner) | `python3 tools/md2html.py out.html "Title" a.md` | WORKS |
| `chestswarm/sheet.py` | a chest designer's folder to a comparison sheet + deck shot | `python3 tools/chestswarm/sheet.py <folder>` | UNTESTED (needs a designer folder) |
| `art/key-magenta.py` | key out a magenta background, crop to content | `python3 tools/art/key-magenta.py` (see file) | UNTESTED (parses) |
| `art/sea-chart.py`, `art/blender-*.py`, `art/render-viewport.lua`, `art/gen-queue.sh`, `art/prompts/` | Roblox-era art (SeaChart.lua islands, Blender boss spikes, Roblox mesh generation through rbx.mjs) | | OLD (gen-queue.sh made portable, still needs Studio) |

### Numbers and simulators (all odds are PROPOSALS)
| tool | what | command | status |
|---|---|---|---|
| `beatcheck.py` | a reveal's beat list vs REVEAL-BIBLE (holds, must-read beats) | `python3 tools/beatcheck.py beats.json [--tier ...]` | WORKS |
| `chain-sim.py` | boss -> chest tier -> rarity -> grade | `python3 tools/chain-sim.py [chests/h]` | WORKS |
| `climb-sim.py`, `seal-sim.py` | the rarity climb; the seals budget | `python3 tools/climb-sim.py` | WORKS |
| `luck-scale.py` | the luck numbers ladder (to tens of millions) | `python3 tools/luck-scale.py` | WORKS |
| `loot-sim.js` | how often something exciting drops, per loop variant | `node tools/loot-sim.js [hours] [players]` | WORKS |

### Browser (Playwright, page server 8765)
| tool | what / when | command | status |
|---|---|---|---|
| `wb/ship.py` | workbench publish prep | see top 10 | WORKS (prepare) |
| `wb/crawl3.js` | lists and copies what a page loads (waits 55 s per page) | `node tools/wb/crawl3.js http://127.0.0.1:8765/ <outdir> <page>` | WORKS (inside ship.py prepare) |
| `wb/gpucost.js` | GPU-expensive operations per second of play (PASS/WARN) | `node tools/wb/gpucost.js <url> [seconds]` | WORKS |
| `wb/guard-laneJ.py` | puts the published v2 defeat files back into a build (uses `tools/wb/keep-defeat-v2/` when the scratch has no `keep/`) | run by both ship.py | WORKS |
| `wb/live-manifest.json`, `wb/wrapper-index.html`, `wb/keep-defeat-v2/` | what is live; the workbench wrapper; the published defeat files | data | - |
| `wb/chk.js`, `wb/chkfish.js` | an older copy of slice.js and a fishing check; loaded by nothing (HANDOVER-TECH 0) | | OLD (chk.js is not a node script) |
| `game/ship.py`, `game/crawl.js`, `game/robot.js` | the game artifact build, crawl, robot (see `game/README.md`) | see top 10 | WORKS (prepare end to end) |
| `trailer/film.js` | film any page frame-exact to PNGs | `node tools/trailer/film.js <url> <startMs> <durMs> <outdir>` | WORKS |
| `trailer/fx/eyefilm.js` | films a page with a config (the eye shots) | `node tools/trailer/fx/eyefilm.js <page> <cfg> <ms> <out>` | UNTESTED (parses) |
| `danger-probe.js` | "mobs feel dangerous" measured on the 8767 build copy, 100 s per run | `node tools/danger-probe.js [runs] [secs]` | UNTESTED (long; parses) |
| `finish-land.js`, `finish-open.js`, `finish-openhits.js`, `finish-strip.js`, `finish-strip3.js` | fight-page finish checks; strips write to `<SCRATCH>/finish/strip/` | `node tools/finish-strip.js` | UNTESTED (parse; strip paths made portable) |

### Video (ffmpeg; ElevenLabs only through the network proxy)
| tool | what / when | command | status |
|---|---|---|---|
| `trailer/factory/` | VIDEO FACTORY: `render.py` (recipe -> mp4), `batch.py` (a folder), `add_folder.py` (footage -> clips.json), `voice.py` (ElevenLabs line, cached), `clips.json`, `SCHEMA.md` | `python3 tools/trailer/factory/add_folder.py <folder> --dry` | render WORKS, add_folder WORKS (--dry), batch UNTESTED, voice UNTESTED (paid API) |
| `trailer/shots.py` | shot list + hook check | see above | WORKS (new) |
| `trailer/cut.py` | a spec.json of shots to an mp4 (the older cutter; video1/ed3 call it) | `python3 tools/trailer/cut.py spec.json out.mp4 [--sheet s.png]` | UNTESTED (parses) |
| `trailer/outro/` | the 4.6 s DREADTIDE outro: `add_outro.py`, `build_outro.py` | `python3 tools/trailer/outro/add_outro.py in.mp4 out.mp4 --logo L2 --vo none` | add_outro WORKS |
| `trailer/music/` | the 16-track music library (`library.json`), `gen.py` (ElevenLabs music), `build.py` | | UNTESTED (gen.py calls a paid API) |
| `trailer/video1.py`, `trailer/squad/ed3_*.py` | one-off trailer scripts | `python3 tools/trailer/video1.py --check` | WORKS (--check only); BROKEN inputs: `docs/videos/trailer/vo2/trim/`, `docs/videos/trailer/sfx/` and the scratch `ed3/fr`, `ed3/au` are not in the repo |
| `trailer/fx/crack.py` | cracked-glass screen effect | see file | UNTESTED (parses) |
| `trailer/fonts/`, `jersey25.ttf`, `voices/` | fonts; voice casting notes | data | - |
| `judge/` | `qc.py` (measured faults of a video), `make_sheets.py`, `vpack.py`, `agg.py`/`agg2.py` (panel results) | `python3 tools/judge/qc.py video.mp4` | qc + make_sheets WORKS; vpack, agg UNTESTED |
| `discord/feed.py` | posts finished loop videos to his Discord, reads his votes | `python3 tools/discord/feed.py --dry` (SAFE: nothing sent) | WORKS (--dry only; posting not run) |
| `discord/setup.py` | the Discord server layout | `python3 tools/discord/setup.py --check` | UNTESTED (network) |

### Other helpers' folders (not checked here)
`research/` (video study), `pagegate/` (page gate), `playtest/` (playtest robot): owned by other helpers; see their own READMEs.

### OLD: the Roblox-era `src/` tools (kept, not used by the web game; need Roblox Studio + MCP, Windows paths)
`run.sh`, `export.sh`, `apply-edits.js`, `bundle-lua.js`, `rbx.mjs`, `verify-sync.js` + `.lua`, `sim-first-fight.lua`, `extract/`, `analysis/`, `sim/`, `tests/` (`run-lune.sh` now finds `lune` on PATH first), `specs/`, `edits/`, and the MCP argument files `a.json`, `cap.json`, `e.json`, `k.json`, `m.json`, `play.json`, `stop.json`, `up.json`.

Backups of every file changed by brief 314-T: `<file>.bak-314` next to it.
