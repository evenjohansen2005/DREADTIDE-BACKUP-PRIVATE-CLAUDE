# Brief 314-T: UPGRADE THE OLD TOOLS: every tool works from the repo, one index says what each is for, the best free tools from the scout are added, and one self-test proves it all
GOAL (what he and every later session get): a new session runs ONE command and knows which tools work; no tool is broken by the old machine's paths; the visual-diff, pixel-snap and shot-detection tools the scout found are part of our kit.

Written 2026-12-17 ~08:09 UTC (machine time) by the orchestrator (Opus 5.5). Helper: Opus 5.5, medium effort. Repo root = /home/user/pirategame123 (old docs say "/home/user/Ny mappe/X" = the repo root + X). Server: http://127.0.0.1:8765/ serves docs/redesign/v3. Do NOT run git. Do NOT publish, post or send anything (no Discord message, no artifact publish: ship.py only with `prepare`/dry runs).

## His words (verbatim, OWNER-LOG entry numbers)
- "Upgrade old tools" (320)
- "also perhsps study github repos ALOT, rhere could be ALOT i mean ALOT of good stuff out there for us, eye awakening, time saving, free. I mean it." (311)

## Read first (only these)
docs/HANDOVER-TECH.md sections 1-2, docs/research/2026-12-17-github-scout/SCOUT.md (the scout's ranked repos and trial notes), .claude/skills/pirate-art-toolchain/SKILL.md and .claude/skills/ship-fight-workbench/SKILL.md (they name tools and paths).

## Files you own (and ONLY these)
tools/** EXCEPT tools/research/ (a video-study helper is writing there), tools/pagegate/ (a page-gate helper is writing there) and tools/playtest/ (leave it as it is). Plus the path mentions inside .claude/skills/*/SKILL.md (paths only, no rule changes). Back up every file you change as <file>.bak-314. No game files (docs/redesign/**).

## What to make
1. PORTABLE: one small resolver (tools/root.py and tools/root.js: ROOT = $DREADTIDE_ROOT or the repo root found from the file's own location; SCRATCH = $DREADTIDE_SCRATCH or a temp folder) used by every tool that still has the old machine's path: tools/discord/feed.py, tools/game/{robot.js, ship.py, crawl.js}, tools/trailer/{video1.py, squad/*.py, factory/render.py, factory/add_folder.py}, tools/art/gen-queue.sh, tools/wb/{crawl3.js, ship.py, gpucost.js}, tools/quotes/{check.py, anyq.py} (the last three are partly done; finish them), and any other you find (`grep -rl "Ny mappe" tools`). Each touched tool must run here in its safe mode (help / dry run / a tiny sample) and you print the result.
2. INDEX: tools/README.md: every tool and folder in one line each: what it does, when to use it, the command, STATUS = WORKS (tested today) / OLD (the Roblox-era src/ tools: run.sh, export.sh, apply-edits.js, bundle-lua.js, rbx.mjs, extract, analysis, sim, tests, specs, edits: keep them, mark them) / BROKEN (why). The first lines: the 10 tools a new session uses most.
3. NEW from the scout (each with 3 lines of usage in the index and one test on OUR material, outputs in /tmp/claude-0/s/221222728680/scratchpad/314t/):
   - tools/vdiff/: a before/after picture diff of pages (odiff or pixelmatch, whichever installs cleanly): % changed + a diff image; test on docs/redesign/v3/fxkit/game/310c-before.png vs 310c-after.png.
   - pixel snapping in the pixel kit (pixel-snapper with an explicit --pixel-size, or the same idea in Python if it will not install): test on one sprite crop from a page screenshot.
   - tools/trailer/shots.py: PySceneDetect shot list + first-shot length (a hook check: flag a first shot over 1.5 s); test on docs/redesign/v3/fxkit/pages/fight/lab/crewfruit/reel.mp4.
   Installs only in user space (pip --user / npm in a tools folder with package.json); read any install script before running it; no `curl | bash`.
4. tools/selftest.sh: runs every WORKS tool on a tiny sample and prints OK/FAIL per tool, in under 3 minutes; the next session runs it first.

## Do NOT
No colour-blindness tool or check (his 168 and 320). No game files, no git, no publishing or posting, no deleting tools (mark them OLD instead).

## Report (under 150 words, weakest first)
Which tools are still BROKEN and why; selftest result (OK/FAIL counts); the 3 new tools' test results; what you did NOT check.
