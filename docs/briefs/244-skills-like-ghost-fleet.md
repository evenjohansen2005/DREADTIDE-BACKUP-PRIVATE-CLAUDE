# Brief 244: NEW SKILLS WITH WHAT GHOST FLEET HAS (owner 244, 2026-12-17 ~00:05 UTC, written by Opus 5.5)

## His words (verbatim)
"I gotta say I really like the ghost fleet skill, it has uniqueness, its cool, it looks nice etc. When are you making a lot more stuff too?"

## What Ghost Fleet has (lesson 45): copy these QUALITIES, never its look
1. ONE idea a kid reads in 1 second (ghost ships in the sky fire on the enemy).
2. A HUGE picture that fills the sky or the screen (not a small effect on a small captain).
3. Hits that STACK (x1..x10 counter, accelerating), then ONE mega hit and ONE big number that slams (250,000).
4. Its own COLOUR IDENTITY that pops against the dusk deck (ghost green/teal on purple-coral).
5. A hook frame at 0.0 s: the strongest picture is already on screen in frame 1 (the fleet with its gunports flaring).
6. An ending beat (the fleet burns away from the keel up).
Its known weak points (do better): the captain is tiny in 9:16 (push in 2x when he acts); ten hits landing in one cluster read as one green churn at phone size (spread the targets, give each hit its own spot).

## The reference you build on (read all of it first)
- `docs/redesign/v3/fxkit/pages/trailer/skill-b/NOTE.md` (how Ghost Fleet and The Seventh Door were made, the passes, the weak points),
  `kit.js` (harness, hard-pixel text, figure cache, the dusk deck palettes, shake, hit-stop), `ghost-fleet.html`, `film.js` (filming), `sheet.py`.
- The art rules: `.claude/skills/pirate-art-toolchain/SKILL.md` (code-drawn pixel art only, NO image AI, look at every picture at real size).
- The figures: the captain from the avatar maker (`shared/people.js`), boarders from `fight/lab/swarm/m1-enemies` (installed at run time, never edited).
- It must LOOK LIKE THE GAME (lessons 23-25 in `docs/army/VIDEO-LESSONS.md`): the dusk deck, the game's pixel scale, the crew and boarders as they are.

## Your job
Work in your OWN new folder (given in your prompt). Copy kit.js/film.js/sheet.py from skill-b into it (never edit skill-b).
Make THREE new invented skills, each 4-5 s, each filmed `films/<skill>-9x16.mp4` (1080x1920) and `films/<skill>-16x9.mp4` (1920x1080) with a sheet (a frame every 250 ms).
Do at least 3 passes per skill, looking at the sheet each time, and write NOTE.md like skill-b's (what it is, beat timings, passes, honest weak points).
Then put the films into the factory catalogue: run `flock /tmp/claude-0/s/856526756403/scratchpad/clips.lock python3 tools/trailer/factory/add_folder.py <your folder>`
and replace the AUTO entries with named moments (ids with your own prefix, t0/t1 of each beat, tags, a note). Edit clips.json ONLY under that same flock (another builder edits it too). "real": false (invented skills).
Then make ONE factory video per skill: a recipe in `docs/videos/loop/factory/skills2/recipes/` (read `tools/trailer/factory/SCHEMA.md`) with:
- Jessica's voice from 0.05 s: an insane spoken hook inside the first second (<= 5 words), short excited reactions on the big beats (lesson 44: never silent);
- music (a track from `tools/trailer/music/library.json`); one real-gameplay clip somewhere (any "real": true clip, e.g. rg-best-950) because every video must contain one;
- captions placed so they never sit on the game's top plate or bottom cards; render with
  `python3 tools/trailer/factory/batch.py docs/videos/loop/factory/skills2/recipes --only <your ids> -j 1` and look at the sheet.
The machine is shared (4 cores, renders running): one render or film at a time, never kill processes by name.

## Report (short)
The three skills in one line each, the strongest one, the film + video paths, honest weak points.
