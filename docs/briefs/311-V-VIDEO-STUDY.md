# Brief 311-V: STUDY REAL VIDEOS: (1) what makes Roblox game videos hook on TikTok/Shorts, (2) how the top Roblox games hook a NEW player in the first 15 minutes
GOAL (what he and the next sessions get): a hook PLAYBOOK built from real videos measured frame by frame (not from opinions), and a BEAT MAP of the first 15 minutes of the top Roblox anime/idle games, plus a re-runnable pipeline so every later session can study more.

Written 2026-12-17 ~07:27 UTC (machine time) by the orchestrator (Opus 5.5). Helper: Opus 5.5, medium effort. Repo root = /home/user/pirategame123. RESEARCH ONLY: do NOT edit any game file, do NOT run git, do NOT publish or post anything.

## His words (verbatim, OWNER-LOG entry numbers)
- "Hourly videos no, just give me proper content, perhaps you have to research 100 roblox videos on tiktok or something, theres prob like hundreds of tiktok videos to TEACH u how to make proper hooks etc on videos for roblox, maybe watch some of them too and not just take ur own notes." (309)
- "Like for checking tiktok videos you could prob use like fmmpeg to pull the framesx ans another tool for the sound turned to words." (310)
- "Perhaps you should study the videos now whilst youre waiting" (311)

## Read first (only these)
docs/GAME-REFERENCE.md (what our game is: a 2D pixel pirate fight with auto waves, 4 tapped cards, boss chests, crew and fruit rolls), docs/DOPAMINE.md.

## Tools (all free; checked reachable 07:06 UTC: tiktok.com, youtube.com, huggingface.co, the Python package index)
- `pip install --user yt-dlp faster-whisper scenedetect` (PySceneDetect for cuts; ffmpeg is at /usr/bin/ffmpeg). faster-whisper model "base" or "small" (public, downloads from HuggingFace on first use).
- Your own eyes on the frames (read on-screen text and what is shown).
- NOT allowed: logins, cookies, paid services (no Higgsfield, no ElevenLabs speech-to-text), posting, commenting, following.
- If TikTok refuses downloads, use YouTube Shorts (the same format; many Roblox clips are cross-posted) and say so.

## Files you own (and ONLY these)
- NEW tools/research/video/: fetch.py (search + download + metadata), analyse.py (frames, cuts, loudness, transcript per video -> one JSON), README.md (re-run in 3 lines).
- NEW docs/research/2026-12-17-video-study/: PLAYBOOK.md, videos.csv (one row per video: url, platform, views, likes, length, date, game shown, format, first-second description, cuts in 0-3 s, words in 0-3 s, text on screen, music y/n, ending/CTA), BEATMAP.md.
- Downloaded videos and frames stay in /tmp/claude-0/s/221222728680/scratchpad/video/ (NOT in the repo: size and other people's content). The repo gets text, numbers and links only.

## Part 1: 40-60 Roblox game short videos
- Choose with intent: about two thirds with high views (top results for searches like roblox anime game, roblox new game, roblox gacha, roblox idle, roblox one piece game, roblox devlog) and one third with low views from similar creators (the contrast teaches more than hits alone). Also 5-10 videos where a developer shows his OWN game (devlog / "I made a Roblox game").
- For each: metadata; frames at 0, 0.25, 0.5 ... 3.0 s then every 2 s; cut count in 0-3 s and over the whole video; loudness curve (ffmpeg ebur128 or astats); the words spoken (subtitles if present, else faster-whisper); the text on screen; what happens in second 0, 1, 2, 3.
- PLAYBOOK.md: the patterns that separate high-view from low-view videos, each with 2-3 real examples (links) and the measured numbers; the formats that recur; length; how they end; what a game developer's own video does that works. Mark clearly what is MEASURED vs what is your reading. Then: 5 concrete video ideas for OUR game (only from footage our game really has: boss chest reveal, the 13 crew/fruit moves, crew and fruit rolls, the fight), each with its first 3 seconds written out.

## Part 2: the first 15 minutes of top Roblox anime/idle games
- Pick 4-6 top games of the kind (anime fighting/idle/gacha, high player counts now; say how you chose). For each, find a real FIRST-TIME playthrough on YouTube (a player new to the game, not a guide).
- BEATMAP.md: minute by minute (0-15): first input, first reward, first upgrade, first gacha/roll, first boss, first "whoa" moment, first time money is asked for, first waiting, first goal shown; time between new things; what the screen tells the player to do. Then one table across games: the median time to each beat. Then compare with OUR game as GAME-REFERENCE.md describes it: where we are slower, faster, missing a beat.

## Report (under 200 words, most useful first)
The 5 strongest measured hook patterns (with numbers); the beat-map medians; where our first 15 minutes differ most; the 5 video ideas in one line each; what failed (downloads, tools); what you did NOT check.
