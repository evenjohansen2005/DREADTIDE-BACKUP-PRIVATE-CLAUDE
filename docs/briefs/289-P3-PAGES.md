# 289-P3-PAGES: the page side of P3, in parallel with the integrator's P2

Written 2026-12-17 by the planner (Opus 5.5). Read `docs/briefs/COMMON.md` first (hard rules), then `docs/briefs/281-ONE-GAME.md` (the plan; you do part of P3 early), `docs/redesign/v3/fxkit/game/AUDIT.md` (sections 0 and 1: what every page does today) and `docs/redesign/v3/fxkit/pages/shared/SHELL-NOTES.md` section 0 (shell v2: ids, ?game=1, SHELL.dev, save).

## His words (verbatim, OWNER-LOG)
- "Oh my god estimate on the one game integrator, why is it so slow? Can you speed it up or something?" (289)
- "REALLY BRAINSTORM HOW YOU'RE GOING TO DO THIS FLAWLESSLY." (281)

## Why you exist
The integrator is busy with P2 (the fight and fishing inside the shell) and owns `pages/shared/shell.js`, `pages/shared/state.js`, `pages/fight/**`, `sea/out/**` and `pages/rolls/**`. NEVER edit those. You do the page-side P3 work on every OTHER page, now, so P3 is half done when P2 lands.

## Do, page by page (armory, skills, treasury (store), daily, pass, crew, guild, ranks)
1. **DATA CONTRACT FIRST**: write `docs/redesign/v3/fxkit/game/DATA-CONTRACT.md`: the PLAYER fields the pages write and the fight reads. At least:
   - `PLAYER.weapons`: [{id, name, rarity 0-6, grade 'F'-'S', plus 0-10, stars 0-5, power, from}]
   - `PLAYER.equipped.weapon`: an id
   - `PLAYER.loadout`: {weapon, fruit, crew, ultimate}, as skill ids
   - `PLAYER.items`: {id: count}, for materials, potions, rerolls, keys
   - `PLAYER.gems` split as {earned, bought}, but only if state.js allows it. If not, write it as a request to the integrator in the contract.
   Read state.js (read-only) to match what exists. The integrator follows this file for the fight side. Keep it short.
2. **The pages WRITE the contract.**
   - ARMORY: equip writes `PLAYER.equipped.weapon`, and the rack reads `PLAYER.weapons`. Keep the mock list only as the first-run seed.
   - SKILLS: the loadout writes `PLAYER.loadout`.
   - DAILY and PASS: their claims add to the wallet and to `PLAYER.items`. They give NO weapons (DECISIONS 287/288).
   - STORE: what is "bought" goes to `PLAYER.items` (not `PLAYER.treasury`).
   Every page passes `persist:true` to `SHELL.mount`.
3. **Names (DECISIONS 'THE ECONOMY CALLS')**: in page text and labels, Beli becomes DOUBLOONS, and DICE are removed. The shell's own top-strip label is the integrator's job: tell it in the contract file instead.
4. **Store**: LOCK costs 40. The fruits tab uses the ROLLS page's fruit art (read `pages/rolls/` read-only and copy the drawing code, don't import across).
5. **Test buttons** only with `SHELL.dev` (`?dev=1`): the pass "(TEST)" buttons, guild "HIT HIM (TEST)", the store "DEMO: NOTHING HERE IS BOUGHT" banner, and the crew "MOCK" tag.
6. **Titles and ids**: ranks titles itself "LEADERBOARDS", the pass "BATTLE PASS", and guild mounts as `page:'guild'`.

## Check
Run each page's own check.js (fix what you broke), then a walk with `?game=1` through armory, skills, store, daily, pass, crew, guild and ranks. The walk must show: an equip in the armory is seen in `PLAYER.equipped` on every page; a loadout change survives a reload; a daily claim raises the top strip. Report 0 page errors and 0 console errors. The server on 8765 runs; do not stop it.

## Rules
- Back up every file before your first edit (`file.bak-289`).
- Never touch shell.js, state.js, the fight, fishing (`sea/`), or rolls.
- No new art beyond the fruit copy. No sounds. Nothing published.
- Run `python3 tools/briefs/banned.py` on your notes.
- Final reply, 8 lines max: weak points first, the contract in 3 lines, the check result, and the paths.
