# Brief 106: IMPLEMENTATION SWEEP (what the game IS in code today). Written 2026-12-16 14:40 UTC by Opus 5.5 (owner entry 167).
GOAL: a factual, evidence-backed map of what exists and runs today, so the lead can write the authoritative current-game reference without trusting memory.

## Why (owner, entry 167, his words)
- "Do not assume you know what the game currently is simply because you remember an older version." (167)
- "If historical records conflict with the present implementation, investigate the discrepancy instead of silently combining incompatible versions." (167)

## Context you need (short)
There are TWO implementations, and they are not the same game:
1. THE ROBLOX PLACE in `src/` (Rojo layout, Luau). A complete knowledge base of it was written on 2026-12-08 in `docs/game/` (00-START-HERE.md explains ORIG vs NOW). It is READ-ONLY.
2. THE WEB REDESIGN (HTML canvas pages) in `docs/redesign/v3/`, started 2026-12-13, where all current work happens. Pages live in `docs/redesign/v3/fxkit/pages/` (upgrades, daily, home, gear, skills, rerolls, dungeon, line, lab, bundle, shared, fight). The current fight page is `fxkit/pages/fight/lab/slice2/` (index.html, slice.js, warden.js, hud*.js). The chest-reveal lab is `fxkit/pages/fight/lab/chest/` (chain2.html, hero.html). `fxkit/pages/fight/lab/whatsnew/` is the START HERE page of the published workbench. The files that are LIVE on the workbench are listed in `tools/wb/live-manifest.json` (path -> sha256). The approved fishing page is in the redesign too (find it; it is frozen).

## Read first (in this order; then explore as needed)
1. `docs/game/00-START-HERE.md`, `docs/game/01-overview.md`, `docs/game/15-pages-now.md`, `docs/game/19-what-to-change.md` (Part B headings only).
2. `docs/OUR-PAGES.md` (2026-12-15 page audit), `docs/HANDOVER.md` sections 2-3, `docs/HANDOVER-TECH.md`.
3. `tools/wb/live-manifest.json` and the wrapper tab list (array `P` in `/tmp/claude-0/s/856526756403/scratchpad/wb/index.html`, or `tools/wb/wrapper-index.html`).

## Questions to answer (facts with `file:line` or a measured number; label anything else INTERPRETATION)
1. For each system: fight (waves, boss, crew, skills, ultimate, dodge, AUTO), loot/chests/rarity/grade, gear/equipment, currencies, upgrades, daily, fishing, rebirth/prestige, story/arcs, rolls (bloodline/fruit/style/weapon), crew hiring, shop/monetisation: does it exist in (a) the Roblox `src/`, (b) the web redesign as a player-facing page, (c) only as a lab toy? How complete? One table.
2. The current fight page as it RUNS: start the 8765 server if down (`cd "/home/user/Ny mappe/docs/redesign/v3" && nohup python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 &`), open `http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html` at 1280x720 with Playwright (`require('playwright')`, run from `/home/user/Ny mappe`), let it play 90 s, and record from `window.SLICE.state()`/`SLICE.log()`: what happens in order (waves, enemies, boss, chest, sail), times, what the player can tap, page errors. Save 6 screenshots (t = 2, 10, 25, 45, 70, 90 s) to `docs/atlas/sweeps/visuals/fight-run-<t>.png`. Do NOT change the page.
3. The page map: which pages exist in the web redesign, which are reachable from which (dock, MORE map), which are published where (workbench tabs vs the old game artifact), which are "COMING" placeholders.
4. The numbers that define the game today (from code, `file:line`): fight timings, HP/damage knobs, drop/rarity odds in the chest lab (`tools/chain-sim.py`), luck model, rarity colours, figure sizes.
5. Discrepancies: where docs (HANDOVER, OUR-PAGES, NOW.md, docs/game) disagree with the code as it is now. Check file modification times (`ls -l --time-style=full-iso`) to say what changed after each doc was written.
6. What the Roblox `src/` game has that the web redesign has NOT rebuilt (and the reverse). Was `src/` changed after 2026-12-08? (mtimes)

## Output
ONE file: `docs/atlas/sweeps/implementation.md` (no word limit; dense; tables welcome), sections: 1 Two implementations; 2 Systems table; 3 The fight as it runs (measured); 4 Page map; 5 Key numbers; 6 Discrepancies; 7 Unknowns you could not settle. Plus the 6 screenshots.

## Do NOT
- Edit, move or delete ANY file except your output file and the screenshots. `src/` is read-only. No `git` commands that write. No publishing, no artifact tools.
- No web searches (this is a local sweep). Never read env files, keys or `C:\Users\...\hf_token.txt`-like secrets.
- Do not research or mention the anime-IP topic (owner order).
- No sound work. No phone sizes (desk 1280x720 only).

## Report (under 200 words, to the lead)
Where the output is, the 5 most important facts (each with its evidence), the 3 biggest discrepancies, what you did NOT check.
