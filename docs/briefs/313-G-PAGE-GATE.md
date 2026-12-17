# Brief 313-G: THE PAGE GATE: every page must pass measurements, fresh judges and the orchestrator for BEAUTY and UNDERSTANDING (build it + run it once on all 11 pages)
GOAL (what he gets): one repeatable gate. A page passes only if a stranger understands it from a still in 5 seconds, judges find it appealing against HIS taste, and the measurements (pixel grid, where the eye goes, text size and contrast, one clear NEXT) pass. Run 1 ranks our 11 pages and says exactly what fails on each.

Written 2026-12-17 ~08:04 UTC (machine time) by the orchestrator (Opus 5.5). Helper: Opus 5.5, medium effort. Repo root = /home/user/pirategame123. Server: http://127.0.0.1:8765/ serves docs/redesign/v3 (if down: `cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1 &`). Do NOT run git. Do NOT publish anything. Do NOT edit any game file: you MEASURE and JUDGE only.

## His words (verbatim, OWNER-LOG entry numbers)
- "I also want pages to be clear like it must pass you and some judges for being visually appealing and easily understandable and maybe more u perdonally think of, ur the orchasdtartor and the smartest" (319)
- "if you feel any page feels off like the art isnt the best it could be, improve that too." (307)

## Read first (only these; BUILD ON what exists, do not reinvent)
1. docs/PLAYBOOK.md rules 46-52 (the eleven UNDERSTANDING TESTS U1-U11 and the SAFETY VALVE 49: a rule that would delete something he liked loses).
2. docs/briefs/ART-DIRECTION.md and docs/briefs/HIS-TASTE.md IN FULL, docs/DISLIKES.md, docs/NORTH-STAR.md (the bar: extravagant, a movie, amaze instantly).
3. The existing tools: tools/salience.py (where the eye goes first), tools/pixelgrid.py and tools/pixlint.py (pixel grid), tools/motionlint.py, tools/judge/ (earlier judge packs). Read their headers and USE them.
4. The pages: the shell routes in docs/redesign/v3/fxkit/pages/shared/shell.js (SHELL.routes); open each with ?game=1 (a new player).

## Files you own (and ONLY these)
NEW tools/pagegate/ (gate.js: shots + measurements per page and state; pack.py: judge packs; README.md: re-run in 3 lines; ANSWERS.md: per page, what a stranger SHOULD answer: what the page is for, the one NEXT, what each main thing means), NEW docs/reviews/2026-12-17-pagegate-run1/ (REPORT.md, scores.csv, shots/ as JPG quality 85, under 30 MB).

## The gate (per page; 1280x720 desk only; three states: NEW player (?game=1), MID (a save with a few weapons/crew/fruit), RICH (a full save))
A. MEASURED (by tools):
- 0 page errors, 0 failed requests, load under 2 s.
- PIXEL: art on ONE pixel grid per scene (pixelgrid/pixlint on the main art: >= 80% on its grid; flag any object drawn at a different pixel size beside it).
- EYE: tools/salience.py: the top-3 salient regions; PASS if the page's main thing or its one NEXT is among them.
- TEXT: smallest text height in px and its contrast ratio (WCAG: >= 4.5:1 for small text); count of words on screen; count of buttons that look primary (gold/green big): exactly ONE primary NEXT.
- HONEST: no fake data shown as the player's own (rank, guild, names) in the NEW state.
B. JUDGED (from STILLS ONLY, before reading any code or notes about the page): judge each still as 3 strangers: J1 an 11-year-old Roblox player, J2 an idle-game fan, J3 an art director who knows HIS-TASTE. Each answers the 5-second questions (what is this page for? what do you tap next? what does <main item> do?) and scores APPEAL 1-10 with the one thing that pulls it down and the one thing worth a screenshot. UNDERSTOOD = answers match ANSWERS.md (write ANSWERS.md from the code BEFORE judging, then judge the stills as if you had not).
C. EXTRA criteria (the orchestrator's): ONE WOW (each page has one thing a player would screenshot), CONSISTENCY (the same button language, currency icons and pixel size as the other pages), STATES (new / mid / rich look right; no empty page without a promise of what will fill it).
- PASS = all of A + understood by at least 2 of 3 judges + APPEAL median >= 8 + C met. Anything else = FAIL with the reasons, ranked.

## Run 1
All 11 pages (fight, armory, skills, rolls, fishing, crew, daily, pass, store, ranks, guild; plus anything else the dock or MORE opens) in the three states. REPORT.md: a table (page x state: PASS/FAIL, appeal median, understood 0-3, the measured fails), then per page the top 3 fixes in order of value, with the still. Respect the SAFETY VALVE: never propose deleting something DISLIKES/HIS-TASTE says he liked.

## Report (under 200 words, worst first)
The 3 worst pages and why (measured + judged); how many pass; the most common failure across pages; what you did NOT check.

## CHANGED 08:07 UTC (owner 320 + 168): the colour-blindness check is DROPPED from this gate and tools/cvd_check.py is deleted. No colour-blindness work anywhere (HIS-TASTE hard rule, entry 168).
