# 292-PACE: re-tune the chests for the FIRST SESSION (in minutes of play)

Written 2026-12-17 by the planner (Opus 5.5). Read `docs/briefs/COMMON.md` first (hard rules).

## His words (verbatim, OWNER-LOG)
- "4-5 days for a legendary? Hold on, are you crazy? How is that gonna hook players at all? Who plays a roblox game for 70 days? How long are they playing? Why did your conclusion come to this? Did you not think at all?" (292)
- "Yes I want 1 in N, im sure players get addicted to feeling they got a rare item, like high numbers and stuff. They love HIGH numbers" (184)

## The facts (docs/research/2026-12-13-idle-game-craft.md, GameAnalytics 2025)
- The Roblox median player plays 2 sessions a day of 6.6 min, 16.8 min a day in total.
- Median retention: day 1 10.3%, day 7 1.6%, day 30 0.5%.
- Roblox measures first-play bounce at under 60 s and at 61-180 s.

So whatever a player has not seen in his first session, most players never see.

## The pace to hit (DECISIONS, newest section 'WITHDRAWN: THE SLOWER CLIMB'), in MINUTES OF PLAY
1. First 3 minutes: the first chest opens and climbs to at least RARE. Do it with its chest TYPE, keeping the honest odds of that type.
2. First session (about 10-15 min): the first LEGENDARY. The first boss drops a big chest type, with that type's honest odds.
3. About 1 hour of total play: MYTHICAL within reach.
4. About 10-20 hours of play: CALAMITY for engaged players.
5. The 1-in-MILLIONS: variants on top of CALAMITY (SHINY, GILDED, ABYSSAL). This is the brag almost nobody gets, with a server shout.

## Do
1. Read `fxkit/pages/fight/lab/reveal4v2/model.js`, which is identical to `slice2/chest2/model.js` (TYPES, the haz tables, the type shares, VARS, lucky()). Also read `docs/atlas/economy/runs/sim.py`, `R6-sim.md` and `docs/atlas/economy/REWARDS-286.md`.
2. Propose ONE chest table: type shares, haz and chests per minute in the fight. Add a FIRST-SESSION script: which chest TYPES the first chest and the first boss give. Keep CALAMITY's "1 in N" trophy honest (the base rarity), and keep the variant odds.
3. Add sim player profiles based on the real numbers: MEDIAN (17 min a day, 2 sessions), ENGAGED (1 h a day), GRINDER (3 h a day). Add a knob for the new table (`--knob CLIMB=hook`); v1 stays the default. Print the first-drop times IN MINUTES OF PLAY and in DAYS for each profile.
4. Re-check what the forge costs and the daily and pass rewards do at this pace. Example: grade S, +10 and enchant III must still be weeks of work for an ENGAGED player. Say which knobs move.
5. Write `docs/atlas/economy/PACE-292.md`: the table, the script, a minutes and days table per profile, what changes for the forge, daily and pass, and the weak points.

## Rules
- Do NOT edit model.js or any page; the planner applies it.
- Label numbers [SIM], [MODEL], [RESEARCH] or [GUESS]. Never write a LUCK number as odds.
- No web searches. Nothing published.
- Run `python3 tools/briefs/banned.py` on your file.
- Final reply, 8 lines max: the times per profile (minutes and days), the first-session script, what the forge needs, and the path.
