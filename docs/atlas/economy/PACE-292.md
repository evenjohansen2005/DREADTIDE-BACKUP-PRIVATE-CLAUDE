# PACE-292: the chest table and the first session, set in MINUTES OF PLAY

Written 2026-12-17 by a helper (Opus 5.5) for brief 292. No page and no model.js was edited. Nothing was published. No web search.
His words: "4-5 days for a legendary? Hold on, are you crazy? How is that gonna hook players at all? Who plays a roblox game for 70 days?" (292); "They love HIGH numbers" (184).
Labels: [SIM] printed by `runs/sim.py` (section G). [MODEL] model.js or the table below. [RESEARCH] docs/research/2026-12-13-idle-game-craft.md (GameAnalytics 2025). [GUESS] mine. LUCK numbers are never odds.

---

## A. THE ANSWER IN ONE TABLE (median free player, CLIMB=hook, no daily or pass) [SIM]
Minutes = minutes of active play when the rarity FIRST drops. A morning haul (AFK) counts at the moment it is claimed. 200 players a profile, 90 days, seed 284 (seed 7 in brackets).

| | MEDIAN (17 min a day, 2 sessions) | ENGAGED (1 h a day) | GRINDER (3 h a day) |
|---|---|---|---|
| first RARE+ | **1.7 min**, day 1 (100%) | 1.7 min, day 1 | 1.7 min, day 1 |
| first LEGENDARY | **8 min**, day 1 (96% on day 1) | 8 min, day 1 (100%) | 8 min, day 1 (100%) |
| first MYTHICAL | 13 min, **day 2** (31% on day 1) | **33 min**, day 1 (57% on day 1) | 40 min, day 1 (84% on day 1) |
| first CALAMITY | 4.2 h (3.9), **day 18 (16)** | **9.2 h (10.6), day 10 (11)** | 15.3 h (15.1), day 6 |
| CALAMITY by day 7 / 30 | 25% / 74% | 40% / 88% | 62% / 98% |
| v1 for comparison: LEG / MYTH / CALAM | 14 min day 2 / 42 min day 4 / not in 90 days | 38 min / 1.8 h / 77 h day 78 | 53 min / 2.8 h / 115 h day 38 |

The 1-in-MILLIONS stay the brag (variant odds unchanged [MODEL]): CALAMITY 1 in 960, SHINY CALAMITY 1 in 38,000, GILDED CALAMITY 1 in 384,000, ABYSSAL CALAMITY **1 in 24 million**, and one named ABYSSAL CALAMITY weapon (pool of 4) 1 in 96 million.

Read with the retention numbers [RESEARCH]: day-1 retention is 10.3%, so 9 of 10 players see only day 1. In v1 only 22% of MEDIAN players saw a LEGENDARY on day 1. With the hook table 96% see one. That is the change.

---

## B. THE CHEST TABLE (one table; `--knob CLIMB=hook`)

**Chests per minute in the fight: 0.6 (one every 100 s), unchanged** [MODEL, chain-sim rate]. A faster rate would also raise iron and boss material, which feed the forge, so the pace is set by the odds, not the rate.

**The rule: each better chest makes one more rung CERTAIN** (model.js's own rule, "a better chest makes its low steps CERTAIN"). So the type names a floor a player can learn: GOLD = UNCOMMON or better, DIAMOND = RARE or better, RUBY = EPIC, DEEP-SEA = LEGENDARY, KRAKEN'S = MYTHICAL.

| Chest | Share of fight chests | Step chances (haz) C>U, U>R, R>E, E>L, L>M, M>CAL | Final: COM / UNC / RARE / EPIC / LEG / MYTH / CALAM |
|---|---|---|---|
| REGULAR | 60% | 0.50, 0.40, 0.40, 0.375, 0.20, 0.0833 | 50% / 30% / 12% / 5% / 2.4% / 1 in 182 / 1 in 2,000 |
| GOLD | 27% | 1, 0.60, 0.4167, 0.40, 0.22, 0.0649 | - / 40% / 35% / 15% / 7.8% / 2.1% / 1 in 700 |
| DIAMOND | 10% | 1, 1, 0.60, 0.4667, 0.2143, 0.037 | - / - / 40% / 32% / 22% / 5.8% / 1 in 450 |
| RUBY | 2.5% (1 in 40) | 1, 1, 1, 0.55, 0.2364, 0.024 | - / - / - / 45% / 42% / 12.7% / 1 in 320 |
| DEEP-SEA | 0.4% (1 in 250) | 1, 1, 1, 1, 0.18, 0.0222 | - / - / - / - / 82% / 17.6% / 1 in 250 |
| KRAKEN'S | 0.1% (1 in 1,000) | 1, 1, 1, 1, 1, 0.04 | - / - / - / - / - / 96% / 1 in 25 |
| **all fight chests** | | | 30% / 29% / 21% / 11.4% / 7.1% / 1.95% / **1 in 960** |

Per fight chest [MODEL]: RARE+ 1 in 2.4, EPIC+ 1 in 4.9, **LEGENDARY+ 1 in 11 (about every 18 min of fighting)**, **MYTHICAL+ 1 in 49 (about every 80 min)**, **CALAMITY 1 in 960** (v1: 1 in 29, 1 in 164, 1 in 7,878).
Every rung's final chance rises with a better chest (checked). The step chances above are for model.js's `haz`; they are never on screen.

**The CALAMITY trophy stays honest.** The base rarity is 1 in 960 over all fight chests. The card's "1 in N" is the exact roll of that drop (chest type share x each step x the pool x the variant), as model.js `plan()` does now. One fix is needed for the script below: a SCRIPTED chest's type was not rolled, so its N must start at 1, not at 1 / the type's share.

---

## C. THE FIRST-SESSION SCRIPT (two chest TYPES are fixed; everything inside rolls with that type's own odds)
| When (minutes of play) | What | Odds the player gets [MODEL] |
|---|---|---|
| ~1:40, the first kill (first chest) | a **DIAMOND CHEST** | RARE certain; EPIC+ 60%, LEGENDARY+ 28%, MYTHICAL+ 5.8%, CALAMITY 1 in 450 |
| 1:40 to 8:00 | ordinary fight chests (about 4) | the table above |
| ~8:00, the first boss (the Harbour Warden) | a **DEEP-SEA CHEST** | LEGENDARY certain; MYTHICAL+ 17.6%, CALAMITY 1 in 250 |
| 8:00 on | ordinary fight chests | the table above |
| the second session (day 2) | the morning haul (about 43 chests at AFK 15%, opened one by one) | the table above; this is where most MEDIAN players get their first MYTHICAL |

- Day 1 fights until the first boss falls (the sim sends no fishing before it).
- Knobs: `HOOK_FIRST_CHEST` (2 = DIAMOND), `HOOK_FIRST_BOSS` (4 = DEEP-SEA), `HOOK_BOSS_MIN` (8).
- 1 player in 250 gets a CALAMITY from his first boss and 1 in 450 from his first chest [MODEL]. That is a real "first boss, CALAMITY!" story, rare enough to stay a story.

---

## D. FIRST-DROP TIMES, FULL (`--profiles roblox`) [SIM]
Median [25th-75th]. Play minutes a day (median): MEDIAN 16, ENGAGED 60, GRINDER 194.

| Profile | Rarity | Minutes of play | Hours | Day | Reached by day 1 / 7 / 30 |
|---|---|---|---|---|---|
| MEDIAN | RARE | 1.7 [1.6-1.7] | 0.0 | 1 | 100 / 100 / 100% |
| | EPIC | 1.7 [1.7-5.5] | 0.0 | 1 | 99 / 100 / 100% |
| | LEGENDARY | 8.0 [1.7-8.3] | 0.1 | 1 | 96 / 100 / 100% |
| | MYTHICAL | 13 [8.8-25] | 0.2 | 2 [1-3] | 31 / 100 / 100% |
| | CALAMITY | 252 [99-467] | 4.2 | 18 [8-32] | 2 / 25 / 74% |
| ENGAGED | LEGENDARY | 8.3 [1.7-8.3] | 0.1 | 1 | 100 / 100 / 100% |
| | MYTHICAL | 33 [8.3-55] | 0.6 | 1 [1-2] | 57 / 100 / 100% |
| | CALAMITY | 555 [196-1149] | 9.2 | 10 [5-20] | 5 / 40 / 88% |
| GRINDER | LEGENDARY | 8.3 [1.7-8.3] | 0.1 | 1 | 100 / 100 / 100% |
| | MYTHICAL | 40 [8.3-100] | 0.7 | 1 | 84 / 100 / 100% |
| | CALAMITY | 918 [364-1803] | 15.3 | 6 [2-11] | 11 / 62 / 98% |

With the daily and pass of REWARDS-286 (its luck potions) on top [SIM]: CALAMITY MEDIAN 3.1 h / day 13, ENGAGED 7.7 h / day 9, GRINDER 12.8 h / day 6. LEGENDARY and MYTHICAL do not move.
With every session claiming its own haul (`AFK_PER_SESSION=1`) [SIM]: CALAMITY MEDIAN 2.2 h / day 9, ENGAGED 6.1 h / day 7.

---

## E. THE FORGE, THE DAILY AND THE PASS AT THIS PACE

### The forge still gives weeks (median first day, ENGAGED) [SIM]
| Milestone | v1 | hook | hook + daily + pass | MEDIAN, hook | GRINDER, hook |
|---|---|---|---|---|---|
| main at +10 | 48 | **71** | **46** | not in 90 days | 37 |
| grade S | 59 | **23-32** (two seeds) | **26** | 28-30 | 14-32 |
| enchant III | 61 | **75-76** | **62** | not in 90 days | 37-38 |
| awaken 1 | 62 | 84 | 56 | not in 90 days | 44-45 |
| grade A+ | 4 | 3 | 4 | 4-4.5 | 3 |
Grade S, +10 and enchant III all stay **3 to 11 weeks** for an ENGAGED player. Doubloons and iron are what block the next forge step (ENGAGED: doubloons 43%, iron 35%, awaken doubloons 22% of play days) [SIM].
Why +10 got slower: the main is MYTHICAL from day 1 and CALAMITY by day ~10, so every level costs the MYTHICAL or CALAMITY price (`RARITY_COST_MULT` 8x and 16x) from the start, and a free player loses 2 levels per swap (5 swaps in 90 days).
Why grade S got faster: about 2.6x more LEGENDARY+ drops, each with its own 2.5% S roll [MODEL].

### Knobs that move (the planner's call)
1. **`RARITY_COST_MULT`**: DECISIONS 10 anchored forge costs on MYTHICAL "because everyone has one by day 2". With this table that is true again (MEDIAN day 2, ENGAGED day 1), so the anchor stands. Leave it.
2. **`FREE_TRANSFER_LOSS` (2)**: with 5 swaps the +10 day is 71. If he wants +10 in about a month for an ENGAGED player, set it to 1 (not run).
3. **Grade S**: 23-32 days. If S should be rarer than that, lower GODDS S (2.5%) or keep the TIDE MARKS pity at 100. Not changed.
4. **The luck potions now point at CALAMITY** (DECISIONS 292). LEGENDARY and MYTHICAL come anyway, so a potion's job is the top rung [MODEL rates, `--values --knob CLIMB=hook`]:
   - LUCK x2, 15 min: CALAMITY chance in that window 0.9% -> 1.9%.
   - LUCK x5, 30 min (the RUBY hoard): 1.9% -> 9.0%.
   - LUCK x10, 60 min (THE KRAKEN'S HOUR, claim 30): 3.7% -> **31%**. That is the month's event.
   - LUCK x25, 10 min (pass tier 26): 0.6% -> 15%.
   Model.js luck does not touch the VARIANT roll. If the daily's potions should point at variants too (DECISIONS 292 says "CALAMITY and variants"), the variant roll needs its own luck rule (not decided, not in the sim).
5. **REWARDS-286 section A ("that only works if rarity is slow") is replaced**: with the slow climb withdrawn, the potions are worth something because CALAMITY is a 10-hour thing, not because LEGENDARY is a 4-day thing. The reward cells themselves need no change; their card text should name CALAMITY, not LEGENDARY.
6. **Pass tiers** [SIM, with REWARDS=286]: ENGAGED reaches tier 10 / 20 / 30 on day 8 / 16 / 25 of 28; MEDIAN reaches tier 10 on day 16 and not tier 20. The pace change does not move these (quests pay the XP).
7. **The keyed chests** (RUBY, DEEP-SEA, KRAKEN'S) got new insides: KRAKEN'S is now MYTHICAL certain with CALAMITY 1 in 25 (v1: LEGENDARY certain, MYTHICAL 50%, CALAMITY 1 in 20). The catalogue's key odds and the 1,500-gem KRAKEN key must be re-read against this table.

---

## F. WEAK POINTS (weakest first)
1. **The morning haul decides the MEDIAN player's pace, not his play.** At AFK 15% a haul is about 43 chests, against about 8 fight chests in his 16 minutes. So his CALAMITY comes after only 4.2 h of play (day 18), and his first MYTHICAL comes from the day-2 haul. "Minutes of play" is soft for him. If CALAMITY must stay a 10-hour thing for everyone, cap the chests in a haul (for example 15, coin unchanged), or count the haul at a lower climb. Not run.
2. **The first boss at minute 8 vs a median session of 6.6 min** [RESEARCH]. Day 1 has about 16 minutes in 2 sessions, and 96% of MEDIAN players reached the boss on day 1 [SIM]. But about half of FIRST sessions end before minute 6.6, so they leave with only the DIAMOND chest. `HOOK_BOSS_MIN=6` brings the LEGENDARY inside the median first session; whether the Warden can fall by minute 6 is a fight-length question, not checked.
3. **LEGENDARY becomes common**: one about every 18 minutes of fighting. The reveal's long hold for rare results (PACK-CHEST rule 3) will play for a LEGENDARY many times an hour. The cinema's big steps probably belong at MYTHICAL and CALAMITY now. This is the planner's call, not checked against the reveal pages.
4. **ENGAGED CALAMITY is 9-11 h** (two seeds; 7.7 h with the daily). That is the low end of the 10-20 h target. If he wants it nearer 15 h, lower the M>CAL steps by about a third (global 1 in ~1,400). One knob, not run.
5. **Grade S fell from 59 to 23-32 days** for ENGAGED (more LEGENDARY+ drops roll more grades). Still weeks. It varies a lot between seeds.
6. **The scripted chests' "1 in N"** must start at 1 (the type was not rolled). If model.js keeps 1 / share, the first boss's LEGENDARY would show a LUCK built on "1 in 250" that never happened. That would be a lie on the card.
7. **Not in the sim:** the endless-stage luck bonus (+1% per stage raises every rung later, so real CALAMITY days come a little sooner), variants, fruits, crew luck, trading, real session splits (sessions only change AFK claims, behind a knob). Retention is not simulated: the "reached by day 1 / 7 / 30" columns are for players who stay.
8. **The 17 min, 1 h and 3 h a day are means of a random day** (lognormal spread, 10-15% skipped days, weekends x1.4), as R6 did. ENGAGED and GRINDER are [GUESS].

---

## G. HOW TO REPEAT (from `docs/atlas/economy/runs/`)
TUNED = `--knob AFK_RATE=0.15 --knob DOUBLE_ON_AFK=0 --knob RELIC_PER_KILL=0.01 --knob CORE_HUNTS_PER_DAY=1 --knob "SALV_SCRAP=[0,1,2,4,8,15,40]" --knob MAT_PER_KILL=0.5 --knob ENCHANT_FOLLOWS_TRANSFER=1 --knob "AWAKEN_RARITY_MULT={4:1,5:1.5,6:2}" --knob "AWAKEN_RARE_GOODS=[5,10,15,20,25]" --knob "ENCHANT=[(15,0,0,20000),(120,2,0,80000),(300,5,1,250000)]"` (REWARDS-286 section G).
- hook: `python3 sim.py --profiles roblox --players 200 --days 90 TUNED --knob CLIMB=hook` (and `--seed 7`)
- v1 on the same profiles: `... TUNED --knob CLIMB=v1`
- hook + daily + pass: `... TUNED --knob CLIMB=hook --knob REWARDS=286`
- a haul every session: `... TUNED --knob CLIMB=hook --knob AFK_PER_SESSION=1`
- potion values: `python3 sim.py --values --knob CLIMB=hook`
- `python3 sim.py` with no flags still prints v1 exactly as before (checked by diff, 20 players x 30 days). The new code: `CLIMB='hook'` + `HOOK_*` knobs, `PROFILES_ROBLOX`, `--profiles roblox`, the `pace()` table, `AFK_PER_SESSION`, a minute-of-play clock per chest. One display fix in `--values`: a luck chance over 100% on a common rung is now shown as 100% (it printed -369%).
- What model.js would need (the planner applies it): TYPES[].p = HOOK_SHARES, TYPES[].haz = HOOK_HAZ, the first-session script, and N starting at 1 for a scripted chest.
