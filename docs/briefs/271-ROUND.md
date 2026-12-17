# Brief 271: page mockups (leaderboard first) and a skills round (2026-12-17 02:19 UTC, Opus 5.5 main session)
GOAL: he SEES the pages the game needs, built to look good (the leaderboard first), and a wave of new skills: good-looking basics (COMMON to EPIC) and out-of-the-box ones.

## His words (verbatim, OWNER-LOG)
- "Perhaps we make tons of new out-of-the-box skills aswell? A few basic ones that look good aswell, like common-epic that still look good, feel well, and give some variation to the game?" (271)
- "Idk how youre doing on the brainstorm, but perhaps mock up some of the pages like leaderboard, could be easy to make no? With like a picture of their face next to their roblox username, whether its based on ENDLESS STAGE, RAREST WEAPON DROP, like different concepts like that, also showing what # we're at whether it says 100+, which is always visible if we're not top 100 and so on?" (271)
- "I want you to get really creative, and make it look good." (271)
- "Robux page where they can see every game-pass etc?" (267)
- "Its a UI-only game, which is a bet against Roblox itself." (13)

## Read first (only these)
1. docs/briefs/COMMON.md (standing rules), docs/briefs/HIS-TASTE.md, docs/DISLIKES.md, docs/briefs/ART-DIRECTION.md (the look rules: 2-px grid, rarity colours, outlines).
2. The two pages built yesterday in the real shell, as the model for a page: docs/redesign/v3/fxkit/pages/skills/ (NOTES.md, shots/main.png) and docs/redesign/v3/fxkit/pages/pass/ (NOTES.md, shots/main.png); the shell: docs/redesign/v3/fxkit/pages/shared/SHELL-NOTES.md; faces: shared/people.js + shared/PEOPLE-NOTES.md (PEOPLE.random(seed), PEOPLE.avatar, PEOPLE.draw).
3. For JOB B also: docs/SHELF.md (rows SKILL FEEL, SWARM, skill lanes s1-s6, DOJO, SPLIT), fight/lab/dojo/NOTES.md, the swarm best-of (lab/swarmbest/), fight/lab/slice2/slice.js CARD table (line ~55) for the fight's units.

## Rules (both jobs)
- Desk 1280x720 only (no phone). No new sounds (existing sfx files only). No image-generation AI. Nothing published. No edits outside your own folder.
- Mock data is allowed and must be marked as mock in NOTES. Made-up usernames are fine (Roblox-style, e.g. "brinebeard_2011"); never a real person's name or username. Faces are drawn with OUR avatar maker (people.js), never pictures of real avatars.
- Luck: LUCK xN is the big number (DECISIONS 2026-12-16 20:13); the TRUE "1 in N" may be shown as a trophy on result cards (his 184: "Yes I want 1 in N ... They love HIGH numbers"). NEVER write the LUCK number as if it were the odds (e.g. LUCK x27,152,900 is NOT "1 in 27,152,900"). (Corrected 02:27 UTC; my first line here was too strict.)
- Money (store page): the Roblox rules in docs/atlas/MONETIZATION-PLAN.md section 1; every product shows what it does; no fake discounts, no countdown pressure, odds on anything random.
- LOOK at every still at full size before reporting; say the weak points first.

## JOB A (Fable): PAGE MOCKUPS, real pages in the shell, clickable
Folder: docs/redesign/v3/fxkit/pages/ranks/ (then treasury/, sail/, card/ if you get to them).
A1 RANKS (the leaderboard, the main job; make it look GREAT):
- Boards (tabs), each with its own icon and its own "what the number means":
  - DEEPEST (endless stage);
  - RAREST DROP (the rarest weapon pulled: the weapon card + its rarity colour + grade + LUCK xN);
  - BIGGEST HIT (one hit's damage);
  - BOUNTY (total power);
  - BOSS HUNTER (bosses killed this week);
  - BIGGEST CATCH (fishing).
  Add your own if you find a better one.
- Scope toggles: SERVER / FRIENDS / GLOBAL; THIS WEEK / ALL TIME.
- Each row: rank, the player's FACE (a pixel bust from people.js), username, title, the value (and for RAREST DROP the item). Top 3 on a podium, big, with crowns or a medal treatment; #1 gets a shimmer.
- YOUR ROW is pinned at the bottom, ALWAYS visible:
  - outside the top 100 it says "#100+" (his word);
  - add how far you are to the next rank or the top 100 ("1,240 more to enter the top 100"), honestly;
  - when you scroll to your own row inside the top 100, it highlights.
- Life: rows slide in when you open a board, rank-change arrows (up/down), a gentle reveal when switching tabs. Cool, not busy; readable text (min 16 px, mostly 20+).
- Then stills in ranks/shots/ (main, each board, your row outside and inside the top 100) and a check.js (0 page/console errors, real clicks).
A2 if time allows, in this order:
- TREASURY (the Robux store: every game pass and product from MONETIZATION-PLAN.md section 3, each tile with a small looping preview or picture of what it does, its price in Robux, owned state);
- SET SAIL (the game modes menu: THE VOYAGE story, THE DEEP endless, the huge-boss mode (name not decided: show "LEVIATHAN RAIDS" with a "name not final" note in NOTES), the server boss with its countdown, the TRAINING dummy room; locked ones show what unlocks them);
- CAPTAIN'S CARD (CORRECTED 02:20 UTC: the WANTED POSTER is REJECTED, entry 32 "wanted poster is ass"; no wanted-poster look anywhere): the profile pop-up when you tap a player: face, name, title, best weapon (rarity + grade), fruit, sea reached, rarest drop with LUCK xN; a clean game card.
Each is a real page with stills; same rules.
Report (under 200 words): pages done, stills paths, what you invented, weak points first.

## JOB B (Opus): SKILLS ROUND, new skills that look good and feel good
Folder: docs/redesign/v3/fxkit/pages/fight/lab/skills2/
- Build at least 12 skills with the existing engine (dojo/engine.js, the SPLIT kit, the swarm lanes' clip format), in the fight's units (slice.js CARD).
  - 6 BASIC, from COMMON to EPIC (2 C, 2 U, 1 R, 1 E). Simple, with ONE clear idea each, satisfying hits, readable at fight size; the kind a player is happy to get early.
  - 6 OUT-OF-THE-BOX, from LEGENDARY to MYTHICAL: the "Ghost Fleet / Echoes / Double or Drown" kind he loved. One idea you get in a second, huge next to something you know the size of, cause and effect you can follow, and a payoff (docs/army/WHY-IT-WORKED.md).
- Each skill: a name, rarity, a proposed slot (WEAPON / FRUIT / CREW / ULTIMATE: the slots are being decided; propose one), one line on what you SEE, its numbers (damage, hits, recharge, reach), and a 1280x720 film plus a 16-frame strip.
- Reuse the shelf first: if a swarm or dojo clip already does the idea well, polish it and say so. At least 8 of the 12 must be NEW.
- Variety: a mix of single-target, line, splash, delayed and stacking skills, so the loadout becomes a choice.
- A contact sheet of all 12 (one key frame each, named, rarity frame) at skills2/sheet.png, and a simple clickable page skills2/index.html that plays each one.
Report (under 200 words): the 12 in one line each, what was reused, weak points first.
