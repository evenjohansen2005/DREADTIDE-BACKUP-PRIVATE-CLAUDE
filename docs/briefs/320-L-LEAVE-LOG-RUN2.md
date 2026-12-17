# Brief 320-L: LEAVE LOG run 2: the same 30-minute new-player test on MY VERSION, compared with run 1
GOAL (what he and ASTRA get): measured proof of what my version changed in a new player's first 30 minutes (and what it did not): the same numbers and judges as run 1, side by side.

Written 2026-12-17 ~10:06 UTC (machine time) by the orchestrator (Opus 5.5). Helper: Opus 5.5, medium effort. Repo root = /home/user/pirategame123. Do NOT edit any game file. Do NOT run git except `git archive` / `git rev-parse`. Do NOT publish.

## His words (verbatim, OWNER-LOG entry numbers)
- "make sure your tester(s) playing the game really logs everything properly, whether the core game mechanic is bad (crucial, perhsps i got the wrong word and irs mot core gsme mechanic maybe its core game loop), because if thats bad we'll never get players really, and u have to love the game or want to continue instantly, it mihht be bad models or amimations that make u wanna leave instantly, or hook, or game loop, i want ur tester(s) to log everything, every moment itd leave genuinely" (309)

## Do exactly brief 310-B (docs/briefs/310-B-LEAVE-LOG-TESTER.md: setup, metrics, judging, report) with these changes
1. Frozen copy of the CURRENT HEAD (`git -C /home/user/pirategame123 rev-parse --short HEAD`; it holds my version: the opening promise, AUTO off until the first boss, TRAIN, crates, the goal ladder, honest chest cards, dock badges). Port 8783. Scratch: /tmp/claude-0/s/221222728680/scratchpad/leave2/.
2. Robot rules updated (in a NEW copy tools/playtest/leave2.js; leave.js stays as it was): it presses the BIG button the screen offers (the chest card is honest now), taps lit cards and "TAP NOW", buys in TRAIN when the TRAIN button is lit (the cheapest row first, then DAMAGE), and as a CURIOUS player follows a dock badge every ~3 minutes (look at the page 15-20 s, press its one gold button if it has one, come back to FIGHT). Log every page visit.
3. Output: docs/playtest/2026-12-17-leave-run2/ (same layout as run 1, under 40 MB) with a COMPARE table at the top: run 1 vs run 2 for first tap, strict new things per 5 minutes, the longest nothing-new stretch, % real choice, chest frequency, walls/defeats, doubloons spent, page visits, each persona's quit minute.
4. Judge EVERY contact sheet this time (run 1 judged 18 of 45).

## Report (under 200 words, worst first)
The 5 worst leave moments of run 2; what got better and worse vs run 1 (numbers); each persona's quit minute vs run 1; what you did NOT check.
