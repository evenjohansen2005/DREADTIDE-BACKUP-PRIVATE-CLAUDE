# Brief 319-R: VIDEO STUDY wave 2: 150+ Roblox game shorts, hits vs flops at scale, and does CONCEPT content (things not in the game yet) work
GOAL (what he and the next sessions get): the patterns of wave 1 (43 videos) tested on a sample 4x bigger, by SUBJECT (pull/chest, boss, devlog, news/drama, montage, concept/"should I add this?"), with views, likes and the first frame; and a clear answer on whether made-up / concept content gets views for an unreleased Roblox game and how the honest ones frame it.

Written 2026-12-17 ~09:03 UTC (machine time) by the orchestrator (Opus 5.5). Helper: Opus 5.5, medium effort. Repo root = /home/user/pirategame123. RESEARCH ONLY: do NOT edit any game file, do NOT run git, do NOT post or publish; no logins, no cookies, no paid services.

## His words (verbatim, OWNER-LOG entry numbers)
- "Also perhaps research more hits and flops, perhaps WE need more tiktok worthy content and fake content just to post?" (334)
- "make sure those clips look like they could be our game, like GENUINELY" (220)

## Read first
docs/research/2026-12-17-video-study/PLAYBOOK.md, videos.csv and the work log of wave 1 (what was blocked: YouTube after ~6 downloads, TikTok search needs a login); tools/research/video/README.md (fetch.py, analyse.py).

## How to get MANY videos without a login (wave 1's blocker)
- FIND URLs with the WebSearch tool (e.g. `site:tiktok.com roblox new game`, `site:tiktok.com "roblox" "devlog"`, `site:tiktok.com roblox "should I add"`, per creator: `site:tiktok.com/@zippythedev`), and from wave 1's creators; collect 150-250 TikTok video URLs, with at least 25 creators that post BOTH hits and flops.
- METADATA per URL with yt-dlp `--skip-download --dump-json` (views, likes, comments, shares, duration, date, description, music track, cover/thumbnail URL); download only the COVER image (small) for the first-frame look. Pace requests (a few seconds apart); stop a source when it blocks and say so.
- Full downloads (frames, speech) only for 20-30 of the most informative pairs, as wave 1 did.

## Files you own (and ONLY these)
NEW docs/research/2026-12-17-video-study-wave2/ (REPORT.md, videos.csv, covers.md: a list of covers judged, not the images), updates to tools/research/video/ (new script files only, e.g. collect.py; do not break fetch.py/analyse.py). Downloads and covers stay in /tmp/claude-0/s/221222728680/scratchpad/video2/.

## What to answer (measured vs your reading, always labelled)
1. By SUBJECT: median views and like rate per subject (pull/chest, boss/fight power, devlog day-N, news/drama/stake, music montage, big-number montage, CONCEPT/"should I add this?"/"coming soon"), within-creator where possible.
2. Wave 1's 5 patterns at scale: which hold, which weaken (frame 0 power from the covers; length; a stake/time word in the title).
3. CONCEPT content: for unreleased or small Roblox games, do videos of things not yet in the game do well? How do the honest ones frame it ("concept", "should I add this?", "day N", "vote in the comments")? Any backlash comments ("fake", "not in the game") on misleading ones (read the top comments where the page shows them without a login; otherwise say you could not).
4. Posting: how often do the growing small accounts post (videos per week from their dates)?
5. Five concrete content series for DREADTIDE from this (each with its first 3 seconds), at least two of them honest CONCEPT formats.

## Report (under 200 words, most useful first)
The strongest subjects by numbers; what held/broke from wave 1; the concept-content answer; posting rhythm; the 5 series in one line each; what failed; what you did NOT check.
