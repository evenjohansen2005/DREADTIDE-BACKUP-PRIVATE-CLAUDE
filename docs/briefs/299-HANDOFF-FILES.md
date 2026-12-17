# Brief 299: bring the memory files up to date for the handoff (entries 266-299)

Written 2026-12-17 by the planner (Opus 5.5). Read `docs/briefs/COMMON.md` first (hard rules: NO WANTED POSTERS, verbatim quotes only).

## His words (verbatim, OWNER-LOG)
- "Perhaps the next loop after this is done, is logging everything, updating every file for a handoff, making sure its as detailed as possible so it knows literally everything, its going to do its own loop for like hours until its learnt everything truly, so it doesnt matter HOW big the hand off is." (297)

## Why
A NEW session takes over tomorrow and learns from the files alone. The planner writes the master file (`docs/HANDOFF-2026-12-17.md`). You bring FOUR memory files up to date with everything from owner entries 266 to 299, so nothing lives only in the old chat.

## Read (in this order)
1. `docs/OWNER-LOG.md` from the line `## 266` to the end. Read every entry: his verbatim words, the Reading lines, and every Done and Told line.
2. `docs/DECISIONS.md` from the section "THE PAGE LIST (his 275)" to the end.
3. `docs/LESSONS.md`: the READ FIRST digest at the top and the newest sections at the bottom.
4. The four files you update (below), in full, so you keep their style and structure.

## Update (append or extend; never delete history; keep each file's existing format)
1. **`docs/SHELF.md`** (what already exists, so nothing is rebuilt). Add every piece made in 266-299, one line each: path, what it is, status (shipped / checked / rejected / superseded) and the entry number. It must include at least:
   - pages: ranks, treasury, guild, armory + forge, crew, rolls, skills v2, daily (DEEP HAUL), pass (RAISE THE FLEET);
   - the shell v2 and state.js;
   - the one-game build (game/, tools/game/);
   - the economy files (ECONOMY-A, ECONOMY-B, runs R1-R7, MERGE-284, REWARDS-286, PASS-APPEAL-288, PACE-292, sim.py);
   - the APL research;
   - the artifacts (DREADTIDE, economy, master brainstorm, workbench);
   - the boss lab work and the skills2 lab;
   - the YouTube art;
   - the chest2 + Tide work;
   - the luck fix (`lucky()` in model.js).
2. **`docs/SELF-QUIZ.md`** (what he may ask, answered with entry numbers). Add at least 40 new Q&A pairs from 266-299. Examples:
   - why that poster idea is rejected forever (272);
   - what decides a boss design (268);
   - how fast is a LEGENDARY (292, PACE-292);
   - does the daily give weapons (287);
   - what the pass gives (288);
   - what models helpers use (290, 291);
   - why the pages were small (293);
   - the weapon swap bug (294);
   - how APL works (296);
   - money estimates (295);
   - the 12 economy calls;
   - the luck rule;
   - trading phases;
   - the forge.
3. **`docs/DISLIKES.md`** (every rejection, in his words). Add every rejection and every angry correction from 266-299, each with his verbatim quote and entry number, and what was done about it. At least:
   - 268 Red Regent;
   - 272 the REJECTED wanted-poster idea (never use it);
   - 275 bad questions and "rerolls can't get worse";
   - 277 two photos;
   - 280 store / guild not polished;
   - 286 skills choppy;
   - 287 daily weapons;
   - 289 slow;
   - 290 usage;
   - 292 slow drops;
   - 293 small pages;
   - 294 sloppy weapon swap;
   - 296 losing hope.
4. **`docs/briefs/HIS-TASTE.md`**. Add what he LOVED or approved in 266-299, each with an entry number:
   - leaderboards "basically perfect" (280);
   - the Tide (278);
   - the narwhal's potential (268);
   - armory as a sub-page;
   - skills / crew / daily / pass as pages (275);
   - the pass contents he named (288);
   - weapons only from fighting (287).

## Rules
- Every quote is copied EXACTLY from OWNER-LOG and followed by its entry number: "..." (NNN). Check each file with `cd /home/user/Ny\ mappe/docs && python3 -I ../tools/quotes/check.py <file>`: 0 not found. The checker skips quotes over 400 characters; check those yourself with a small Python `in` test.
- Run `python3 tools/briefs/banned.py <file>` on all four files; each must pass.
- Edit ONLY these four files. Make a backup of each first (`*.bak-299`). Never touch OWNER-LOG.md, DECISIONS.md, NOW.md, CLAUDE.md or LESSONS.md: the planner writes those.
- No web, nothing published.
- Final reply, 6 lines max: how many lines or pairs were added per file, and any entry you could not place.
