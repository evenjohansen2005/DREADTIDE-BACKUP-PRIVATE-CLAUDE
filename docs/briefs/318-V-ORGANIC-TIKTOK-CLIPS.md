# Brief 318-V: TWO TikTok clips for ORGANIC posting (no ads), made like a top Roblox short: the first frame shows power, it works with the sound off, a payoff on the beat; judged hard; the best goes to his private feed
GOAL (what he will SEE when he wakes up): in his private Discord video feed, one or two finished 9:16 clips from the REAL game (the new crew/fruit moves, the chest climb) that he would post to TikTok himself; each one opens on power in frame 0, holds a stake for the whole clip, and pays off.

Written 2026-12-17 ~08:52 UTC (machine time) by the orchestrator (Opus 5.5). Helper: Opus 5.5, medium effort. Repo root = /home/user/pirategame123. Do NOT run git. Do NOT post to TikTok or anywhere public. The ONLY sending allowed: the private Discord video feed through tools/discord/feed.py, and only after a DRY RUN printed in your work log.

## His words (verbatim, OWNER-LOG entry numbers)
- "We should perhaps have a 2nd video that runs no ads since my last ads got me 10 profile viewsx maybe more from for u page but I cant see that" (330)
- "Also I know our game is 2d. So your videos you make have to be genuinelly REALLY well edited, planned, good hooks. U have to choose really well what scenes ur gonna make or create. I do hope I can get atleast 1 vrszy good video for tiktok when I wake up" (312)
- "Hourly videos no, just give me proper content" (309)

## Read first (only these; BUILD ON them)
1. docs/research/2026-12-17-video-study/PLAYBOOK.md (measured: frame 0 shows power; subject beats editing; pulls and chests win; a stake; hits ~55 s median) and BEATMAP.md; docs/CREATIVE-CHARTER.md section 5 (ad/organic clips: sound-off readable, no English needed for the hook, 9:16, whole-pixel scaling).
2. docs/videos/HIS-VOTES.md (his fire/skull votes outrank every judge: fire on "craziest bosses ranked", "bigger than my screen", "rate these skills", "skills that should not exist", "one move that ends you"), docs/videos/LEADERBOARD.md, docs/videos/squad/ed4/*.md (the last scripts), docs/research_notes/Roblox promo shorts scripts and editing/*.md.
3. tools/README.md (the trailer rows: factory/render.py, film.js, shots.py, outro/add_outro.py, music library, voice.py), tools/trailer/factory/SCHEMA.md, tools/trailer/music/README.md (the MIX RULE; use the EXISTING 16 tracks: no new music, his 318), tools/discord/feed.py (its dry run).

## Footage: the REAL game, frozen
`git -C /home/user/pirategame123 archive HEAD docs/redesign/v3 | tar -x -C /tmp/claude-0/s/221222728680/scratchpad/318v/frozen`, serve it on port 8782 (stop it by its PID at the end). Film with tools/trailer/film.js or Playwright at 1280x720 frame-exact. Available moments: the 13 crew/fruit moves in the real fight (crew/fruit decks set through PLAYER.crew / PLAYER.fruit; see pages/fight/lab/crewfruit/NOTES.md and slice2/crew-robot.js), the boss chest climb COMMON -> LEGENDARY with the crew's reaction faces (chest2), the Harbour Warden boss fight, SKYFIRE. Also the existing reel pages/fight/lab/crewfruit/realfight/reel.mp4.

## Files you own (and ONLY these)
NEW docs/videos/organic-318/ (SCRIPT-A.md, SCRIPT-B.md, recipes, the finals A.mp4 / B.mp4 at 1080x1920 UNDER 9.5 MB each (Discord's limit in feed.py is 9.8 MB), a contact sheet per clip, NOTES.md with every judge score and what you changed). Footage and work files in /tmp/claude-0/s/221222728680/scratchpad/318v/. No game files.

## What to make
- WRITE TWO SCRIPTS FIRST (before filming), each with: the one-line idea; second 0 (what power is on screen in frame 0), second 1 (the stake/promise), the middle (the climb), the payoff (on a beat), the end card; the on-screen words (big, few; the hook must also read without English: numbers, rarity colours, icons). Pick from: A "13 crew moves, rarest last" (frame 0 = a flash of the 1-in-333 MOONFALL, then "1 in 2 ... 1 in 333" ladder with the odds on screen, ending on the full MOONFALL); B "the chest that climbs" (frame 0 = the LEGENDARY burst, then rewind to COMMON and climb); or a better one of yours from the playbook's 5 ideas. Each must be a NEW format or a clear upgrade of one he voted fire on.
- MAKE each: 9:16 1080x1920; the 1280x720 game framed by cropping/zooming on the action with WHOLE-NUMBER pixel scaling only (no blur); length 20-55 s (the playbook's hits are long; cut what drags); first shot under 1.5 s (tools/trailer/shots.py must say HOOK OK); music from the library under the MIX RULE; a voice line only if it helps and only with the factory's voice.py (ElevenLabs, the excited Jessica voice per his 235; keep it under 25 words per clip); the DREADTIDE outro (tools/trailer/outro/add_outro.py).
- JUDGE each: (1) the measured checks (HOOK OK, frame 0 shows power, every word readable at phone size, 0 blurred pixel art); (2) three viewer personas scoring 1-10 "would I watch to the end / would I follow" (a Roblox kid, an anime fan, a scroller) with the second they would swipe; (3) LOOK at every second of the final yourself as frames (2 fps contact sheet) and fix what is weak once. A clip goes to the feed only if it passes (1) and scores >= 8 median on (2). None is better than a weak one.
- SEND the passing clips to his private feed: feed.py posts the finished mp4s it finds under docs/videos/loop/ (SOURCES; read it). Copy each PASSING final to docs/videos/loop/c318/<name>.mp4 (you own that new folder too), run `python3 tools/discord/feed.py --dry` and check it lists EXACTLY those files and nothing else (if it lists anything else, STOP and report), then `python3 tools/discord/feed.py --once`. Name each file so its idea reads in the post (e.g. c318/13-moves-rarest-last.mp4).

## Do NOT
No public posting, no new music generation, no image-generation tools, no wanted posters or parchment art, no existing anime characters, no phone-layout work on the game, no game files, no git.

## Report (under 150 words, weakest first)
Which clip is weaker and why; the judge scores and the swipe seconds; HOOK check numbers; what was sent (or why nothing was); what you did NOT check.

## CHANGED 08:56 UTC (owner 331): concepts from the video study: scripts for FOUR (V2 10 CHESTS ONE IS CALAMITY; V3 LEVEL 1 vs MAX music-only, wordless for the PH/BR/ID ad; V1 DEVLOG Day 1; A 13 moves rarest last or V4), rank by the playbook's evidence, finish the best THREE; playbook lengths (montage 16-25 s, narrated 30-50 s); library music only (not music-315) + a no-music export of each for an in-app trending sound.
