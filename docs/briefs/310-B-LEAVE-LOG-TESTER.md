# Brief 310-B: THE LEAVE LOG: a robot plays a new game for 30 minutes, and judges mark EVERY moment a real player would leave
GOAL (what he will READ in the morning): a timeline of a new player's first 30 minutes with every moment someone would quit marked, why (core loop, hook, ugly model, stiff animation, confusion, waiting, economy), how bad, and the picture; plus hard numbers (gaps between new things, the longest dead stretch). It becomes a repeatable gate: after every change to the first session it runs again.

Written 2026-12-17 ~07:00 UTC (machine time) by the orchestrator (Opus 5.5). Helper: Opus 5.5, medium effort. Repo root = /home/user/pirategame123. Do NOT run git. Do NOT publish anything. Do NOT edit any game file: you only PLAY and REPORT.

## His words (verbatim, OWNER-LOG entry numbers)
- "make sure your tester(s) playing the game really logs everything properly, whether the core game mechanic is bad (crucial, perhsps i got the wrong word and irs mot core gsme mechanic maybe its core game loop), because if thats bad we'll never get players really, and u have to love the game or want to continue instantly, it mihht be bad models or amimations that make u wanna leave instantly, or hook, or game loop, i want ur tester(s) to log everything, every moment itd leave genuinely" (309)
- "I want the HOOK of the game to be upgraded and thats the most dangerous one. I dont want it to feel like a chore." (308)
- "I do gotta question tho, our ghest animations were made for dopamine I think, im not sure, how are small chests for? How long are rhey?" (309)

## Read first (only these)
1. docs/GAME-REFERENCE.md (what the game is), docs/DOPAMINE.md, docs/REVEAL-BIBLE.md section 0 (what a reveal is for).
2. docs/redesign/v3/fxkit/game/DATA-CONTRACT.md (PLAYER fields), docs/redesign/v3/fxkit/game/p3-robot.js and p3-pace.js (how the existing robots drive the fight: SLICE.state(), SHELL, waits), tools/game/ship.py (which page the DREADTIDE game opens FIRST: the new player's door).

## Setup (a frozen copy, so other helpers' edits during your run cannot touch it)
- `mkdir -p /tmp/claude-0/s/221222728680/scratchpad/leave/frozen && git -C /home/user/pirategame123 archive HEAD docs/redesign/v3 | tar -x -C /tmp/claude-0/s/221222728680/scratchpad/leave/frozen`, serve `.../frozen/docs/redesign/v3` with `python3 -m http.server 8781 --bind 127.0.0.1` (background), and write the commit id (`git -C /home/user/pirategame123 rev-parse --short HEAD`) at the top of the log.
- Playwright Chromium, 1280x720 only, deviceScaleFactor 1, a FRESH storage (a new player), recordVideo on, sound muted.

## Files you own (and ONLY these)
- NEW: tools/playtest/leave.js (the robot), tools/playtest/sheets.py (frames -> contact sheets), tools/playtest/README.md (how to re-run in 3 lines).
- NEW: docs/playtest/2026-12-17-leave/: LEAVE-LOG.md, timeline.json, metrics.json, sheets/*.jpg (contact sheets, JPG quality 80, frames at 640x360, 12 per sheet), peaks/ and leaves/ (one 1280x720 JPG per marked moment). Keep the folder under 40 MB. The video stays in the scratch folder (path in the log), not in the repo.

## The robot plays like a NEW player (30 minutes of real time, no speed-up)
- It opens the page DREADTIDE opens first, and does what THE SCREEN asks: taps a card when it is lit (real mouse clicks at the card's place), opens a chest when the screen offers it, follows NEXT arrows, red dots and glowing buttons, takes a free roll / a daily when the screen points at it, comes back to the fight. You may read SLICE.state(), PLAYER and SHELL to LOG and to find where a visible prompt is, never to skip anything a player must do.
- When nothing on screen tells a player what to do, the robot waits like a player would (up to 20 s), then tries the dock; log every such stretch as NO PROMPT.
- Log with a time (ms since start): every event (wave start/end, kill, level up, boss start/end, chest start/end, reward + amount, page change, first time each new thing appears: a card, a mate, a page, a currency, a number), every tap, and a frame every 5 s + a frame at every event.

## Metrics (metrics.json + a table in the log)
Seconds to the first tap; seconds between NEW things (list + longest); the longest stretch with nothing new; rewards per minute (count and doubloons); taps per minute; % of time with a real choice (more than one sensible thing to do); length of every wave, every boss fight, every chest reveal (start of the reveal to back in the fight) and every page visit; doubloons in the wallet each minute; NO PROMPT stretches.

## The judging (you, looking at the pictures; harsh, no politeness)
- Look at EVERY contact sheet and every event frame. Judge as three players, separately: P1 an impatient 11-year-old Roblox player; P2 an idle/incremental game fan; P3 a TikTok scroller who opened it from a video.
- For each, mark every moment they would LEAVE: time, persona, category (CORE LOOP, CORE MECHANIC = the card tap itself, HOOK, ART/MODEL, ANIMATION, CONFUSION, WAITING, ECONOMY), what is on screen, why in one line, how bad (1 = annoyed, 2 = might leave, 3 = gone), the frame file. Also mark PEAKS (the moments that make them stay), the same way.
- Then for each persona: the minute they most likely quit, and the ONE change that would have kept them.
- Answer his chest question from the data: how long the boss chest reveal is, how often it comes, what the stretch between two chests feels like (minute by minute), and whether small chests would help or hurt, with the reasons.

## Do NOT
No game edits, no phone, no sound, no publish, no git; do not kill processes you did not start (stop your 8781 server by its PID at the end).

## Report (under 200 words, worst first)
The 5 worst leave moments (time, persona, category, why); the 3 best peaks; the core numbers (first tap, longest dead stretch, gaps between new things, chest reveal length); each persona's quit minute; what you did NOT check. One run, then stop.
