# Brief 196-EDITORS: from the scouts' shortlist to shot lists (one editor per job)

Written 2026-12-16 20:4x UTC by Opus 5.5 (owner entries 195-197). You are ONE editor; your job is named in your prompt.

## His words (verbatim)
- 195: "If you were to make a trailer for the game so far? Something I could post / show my friends? I want it as cinematic, a trailer, you can use elevenlabs for voiceover like, PLAN OUT WHAT PEOPLE POST ON TIKTOK ETC ... You can make some NEW epic moments that arent even in the game at all. I just want to build hype for the game."
- 196: "Reminder of all the skills we have made, all the cool bosses that we havent even investigated, we have a whole fishing page aswell, like theres so much to show"
- 197: "Also use the newer stuff, that might be the best we have"
- The game is called DREADTIDE (for now): a 2D pixel-art pirate game for Roblox. Dark sea, dread, legend, huge sea monsters, chests that climb in rarity up to CALAMITY.

## Read first
1. `docs/army/SCOUTS-196.md`: 45 scouts went through the whole library; 126 picks scored 8+, with file, time and use. Scores are cheap first opinions, not verdicts.
2. `docs/atlas/brainstorms/BS-196-dreadtide.md` sections 5-7 (video ideas, the rules, honesty).
3. `docs/army/JUDGES-193.md` (where real viewers' attention drops and pops).
4. LOOK at every picture you consider (open the PNG with the Read tool). Never pick a moment you have not seen. Paths in the shortlist are under `docs/redesign/v3/fxkit/pages/`.

## The rules every cut follows
- The HOOK happens in the first 1-2 s: the most extreme frame first.
- Nothing over 2 s without a new event. Black gaps, idle stances, tiny numbers, HUD-heavy and cluttered frames are cut (the scouts' main SKIP reasons).
- Numbers BIG and climbing. One hero, one chest or one monster per shot, readable at PHONE size.
- End on the DREADTIDE logo reveal (3 s; six versions are being drawn in parallel, just write "LOGO REVEAL 3 s"), on a frame that loops back into the start.
- Shorts: 12-25 s, vertical 9:16 (1080x1920). The game is 16:9 (1280x720): for each shot say the framing: CROP (a 9:16 window and its centre x in the 1280-wide frame), FULL+BANDS (the 16:9 frame in the middle, big text bands above/below), or ZOOM (a region scaled up; give the box).
- Voice: a few short lines, never a wall of talk (shorts: at most ~15 words in total; the trailer at most ~40). A deep, calm "old sea captain telling a legend" narrator.
- Sound: few and big. One impact per cut, a riser into each reveal, SILENCE right before the peak.
- NEW shots (cinematic, not in the game) are allowed: at most 2-3 per list, each described precisely enough to build in code-drawn pixel art in 1-2 hours.

## Honesty (never break these)
- No fake reviewers, no fake player chat, no fake viewer counts. Invented moments are labelled "cinematic"; gameplay shots carry a small "in development".
- Numbers must be true to the game's rules. LUCK is not odds: the shown LUCK is (true 1 in N)^1.5 x the stage bonus (`docs/DECISIONS.md`, THE BIG LUCK SCALE). So a CALAMITY at LUCK x27,000,000 is a true 1 in ~91,000 roll. Never write "1 in 27,000,000"; write "LUCK x27,000,000".
- His Roblox username is never shown.

## What to deliver
Write your list to `docs/army/shotlists/<your job>.md` with:
1. One line: the idea of the cut and its length.
2. The SHOT TABLE: # | time in the cut (start-end s) | source (file + time window, or "NEW: ...") | framing | on-screen text | voice line | sound cue | why it is here.
3. The first 2 s described frame by frame (the hook decides everything).
4. Where you expect a viewer to swipe away, and what you did about it.
5. The 3 runner-up shots you nearly used.
Then report back in under 200 words: the path, the length, the hook, and your weakest second.
